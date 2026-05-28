import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { discoveryReportSchema } from "@/lib/validations/discovery";
import type { Prisma } from "@/generated/prisma";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;

        const report = await prisma.discoveryReport.findUnique({
            where: { id },
            include: {
                author: { select: { name: true, email: true } },
                client: { select: { name: true, email: true } },
            },
        });

        if (!report) {
            return NextResponse.json({ error: "Report not found" }, { status: 404 });
        }

        // Access Control
        const isAuthor = report.authorId === session.user.id;
        const isClient = report.clientId === session.user.id;
        const isAdmin = session.user.role === "ADMIN";

        if (!isAuthor && !isClient && !isAdmin) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        return NextResponse.json(report);
    } catch (error) {
        console.error("[Discovery GET by ID]", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await auth();
        if (!session || !session.user) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { id } = await params;
        const body = await req.json();
        const result = discoveryReportSchema.partial().safeParse(body);

        if (!result.success) {
            return NextResponse.json(
                { error: "Validation failed", details: result.error.format() },
                { status: 400 }
            );
        }

        const report = await prisma.discoveryReport.findUnique({
            where: { id },
        });

        if (!report) {
            return NextResponse.json({ error: "Report not found" }, { status: 404 });
        }

        // Access Control: Only Admin or Author can edit
        if (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN" && report.authorId !== session.user.id) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const data = result.data;

        const updatedReport = await prisma.discoveryReport.update({
            where: { id },
            data: {
                meetingDate: data.meetingDate ? new Date(data.meetingDate) : undefined,
                contactPerson: data.contactPerson,
                meetingLocation: data.meetingLocation,
                platform: data.platform,
                rgAttendees: data.rgAttendees,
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
                servicesRequired: data.servicesRequired,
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

        return NextResponse.json(updatedReport);
    } catch (error) {
        console.error("[Discovery PUT]", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
