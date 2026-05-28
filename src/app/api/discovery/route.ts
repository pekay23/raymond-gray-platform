import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { discoveryReportSchema } from "@/lib/validations/discovery";
import type { Prisma } from "@/generated/prisma";

export async function POST(req: Request) {
    try {
        const session = await auth();

        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim()
            ?? req.headers.get("x-real-ip")
            ?? "unknown";
        const { success } = rateLimit(`discovery:${ip}`, { max: 5 });
        if (!success) {
            return NextResponse.json({ error: "Too many requests. Please try again later." }, { status: 429 });
        }

        const body = await req.json();
        const result = discoveryReportSchema.safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Validation failed", details: result.error.format() },
                { status: 400 }
            );
        }

        const data = result.data;

        // Try to find a client user if email is provided
        let clientId: string | undefined;
        if (data.clientEmail) {
            const clientUser = await prisma.user.findUnique({
                where: { email: data.clientEmail },
            });
            if (clientUser) {
                clientId = clientUser.id;
            }
        }

        const report = await prisma.discoveryReport.create({
            data: {
                authorId: session.user.id,
                clientId,
                meetingDate: new Date(data.meetingDate),
                contactPerson: data.contactPerson,
                meetingLocation: data.meetingLocation,
                platform: data.platform,
                rgAttendees: data.rgAttendees ?? [],
                opportunityType: data.opportunityType,
                sitesDiscussed: data.sitesDiscussed ? parseInt(String(data.sitesDiscussed), 10) || undefined : undefined,
                clientObjectives: data.clientObjectives,
                painPoints: data.painPoints,
                portfolioSnapshot: data.portfolioSnapshot as Prisma.InputJsonValue | undefined,
                handoverDocsAvailable: data.handoverDocsAvailable,
                dlpPeriod: data.dlpPeriod,
                keyOEMWarranties: data.keyOEMWarranties,
                snagListKnown: data.snagListKnown,
                asBuiltDrawings: data.asBuiltDrawings,
                complianceReqs: data.complianceReqs,
                servicesRequired: data.servicesRequired ?? [],
                otherServices: data.otherServices,
                responseTimes: data.responseTimes,
                reportingFrequency: data.reportingFrequency,
                requiredKPIs: data.requiredKPIs,
                approvalThresholds: data.approvalThresholds,
                communicationChannels: data.communicationChannels,
                preferredModel: data.preferredModel,
                budgetConstraints: data.budgetConstraints,
                contractTerm: data.contractTerm,
                startDate: data.startDate,
                decisionTimeline: data.decisionTimeline,
                nextSteps: data.nextSteps as Prisma.InputJsonValue | undefined,
                additionalNotes: data.additionalNotes,
                preparedBy: data.preparedBy,
                signature: data.signature,
            },
        });

        return NextResponse.json(report);
    } catch (error) {
        console.error("[Discovery POST]", error);
        return NextResponse.json(
            { error: "Failed to create report" },
            { status: 500 }
        );
    }
}

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const searchTerm = searchParams.get("search") || "";
        const page = parseInt(searchParams.get("page") || "1", 10);
        const pageSize = 25;
        const skip = (page - 1) * pageSize;

        const { user } = session;
        
        // Base access clause
        let accessClause: Prisma.DiscoveryReportWhereInput = {};
        if (user.role === "TECHNICIAN") {
            accessClause = { authorId: user.id };
        } else if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") {
            accessClause = { clientId: user.id };
        }

        // Construct compound query
        const whereClause: Prisma.DiscoveryReportWhereInput = {
            AND: [
                accessClause,
                searchTerm ? {
                    OR: [
                        { contactPerson: { contains: searchTerm, mode: 'insensitive' } },
                        { opportunityType: { contains: searchTerm, mode: 'insensitive' } },
                        { author: { name: { contains: searchTerm, mode: 'insensitive' } } }
                    ]
                } : {}
            ]
        };

        const [reports, total] = await Promise.all([
            prisma.discoveryReport.findMany({
                where: whereClause,
                include: {
                    author: {
                        select: { name: true, email: true },
                    },
                    client: {
                        select: { name: true, email: true },
                    },
                },
                orderBy: { createdAt: "desc" },
                take: pageSize,
                skip: skip
            }),
            prisma.discoveryReport.count({ where: whereClause })
        ]);

        return NextResponse.json({
            data: reports,
            meta: {
                total,
                page,
                pageSize,
                totalPages: Math.ceil(total / pageSize)
            }
        });
    } catch (error) {
        console.error("[Discovery GET]", error);
        return NextResponse.json(
            { error: "Failed to fetch reports" },
            { status: 500 }
        );
    }
}
