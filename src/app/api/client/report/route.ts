import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, apiError } from "@/lib/api-helpers";
import { generateAIJson, isAIConfigured } from "@/lib/ai";

interface Recommendation {
  severity: "info" | "positive" | "warning";
  title: string;
  detail: string;
}

/**
 * Client-specific estate report (plan decision #3): scoped strictly to the
 * signed-in client's company/facilities, with a resident-friendly AI summary.
 */
export async function GET() {
  const r = await requireAuth();
  if ("error" in r) return r.error;
  if (r.session.user.role !== "CLIENT" && r.session.user.role !== "ADMIN" && r.session.user.role !== "SUPER_ADMIN") {
    return apiError("Forbidden", 403);
  }

  try {
    const profile = await prisma.user.findUnique({
      where: { id: r.session.user.id },
      select: { companyId: true, company: { select: { name: true } } },
    });

    // Individual (no company) → nothing to aggregate at estate level.
    if (!profile?.companyId) {
      return NextResponse.json({ scope: "individual", summary: null, byType: [], overview: null, recommendations: [], aiSource: "rules" });
    }

    const companyId = profile.companyId;
    const facilities = await prisma.facility.findMany({ where: { companyId }, select: { id: true } });
    const facilityIds = facilities.map((f) => f.id);
    const scope = { companyId };

    const [totalComplaints, openComplaints, byTypeRaw, byPriorityRaw, pmTotal, pmDone, pmOverdue, equipmentTotal, equipmentAttention] = await Promise.all([
      prisma.complaint.count({ where: scope }),
      prisma.complaint.count({ where: { ...scope, status: { notIn: ["CLOSED", "RESOLVED"] } } }),
      prisma.complaint.groupBy({ by: ["type"], where: scope, _count: { _all: true } }),
      prisma.complaint.groupBy({ by: ["priority"], where: scope, _count: { _all: true } }),
      prisma.preventiveMaintenance.count({ where: scope }),
      prisma.preventiveMaintenance.count({ where: { ...scope, status: "DONE" } }),
      prisma.preventiveMaintenance.count({ where: { ...scope, status: { notIn: ["DONE", "CANCELLED"] }, dueDate: { lt: new Date() } } }),
      facilityIds.length ? prisma.equipment.count({ where: { facilityId: { in: facilityIds } } }) : Promise.resolve(0),
      facilityIds.length ? prisma.equipment.count({ where: { facilityId: { in: facilityIds }, status: { in: ["NEEDS_ATTENTION", "DOWN"] } } }) : Promise.resolve(0),
    ]);

    const byType = byTypeRaw.map((t) => ({ name: t.type || "Other", value: t._count._all })).sort((a, b) => b.value - a.value);
    const byPriority = byPriorityRaw.map((p) => ({ name: p.priority, value: p._count._all }));
    const pmCompliance = pmTotal > 0 ? Math.round((pmDone / pmTotal) * 100) : 100;
    const resolutionRate = totalComplaints > 0 ? Math.round(((totalComplaints - openComplaints) / totalComplaints) * 100) : 100;

    const overview = { totalComplaints, openComplaints, pmCompliance, pmOverdue, equipmentTotal, equipmentAttention, resolutionRate, facilities: facilityIds.length };

    let summary: string | null = null;
    let recommendations: Recommendation[] = [];
    let aiSource: "ai" | "rules" = "rules";

    if (await isAIConfigured()) {
      const parsed = await generateAIJson<{ summary?: string; recommendations?: Recommendation[] }>({
        system: `You are a facilities management account manager writing a brief, reassuring estate update for a CLIENT (property owner) in Ghana. Use plain, non-technical language. Return ONLY JSON:
{ "summary": "2-3 sentence plain-language overview", "recommendations": [ { "severity": "info|positive|warning", "title": "short", "detail": "1 sentence, client-facing" } ] }
3-4 recommendations. Ground everything in the numbers. No markdown.`,
        prompt: `Estate "${profile.company?.name}" stats:\n${JSON.stringify({ overview, byType, byPriority }, null, 2)}`,
        temperature: 0.5,
        maxTokens: 700,
      });
      if (parsed?.summary || (parsed?.recommendations && parsed.recommendations.length)) {
        summary = parsed.summary ?? null;
        recommendations = (parsed.recommendations ?? []).slice(0, 4);
        aiSource = "ai";
      }
    }

    if (recommendations.length === 0) {
      summary = `Your estate has ${totalComplaints} logged issue${totalComplaints === 1 ? "" : "s"} (${openComplaints} open) across ${facilityIds.length} facilit${facilityIds.length === 1 ? "y" : "ies"}, with preventive maintenance at ${pmCompliance}% completion.`;
      if (pmOverdue > 0) recommendations.push({ severity: "warning", title: "Maintenance due", detail: `${pmOverdue} scheduled maintenance task${pmOverdue === 1 ? " is" : "s are"} overdue and being prioritised.` });
      if (equipmentAttention > 0) recommendations.push({ severity: "warning", title: "Assets needing attention", detail: `${equipmentAttention} asset${equipmentAttention === 1 ? "" : "s"} flagged for inspection or repair.` });
      if (byType[0]) recommendations.push({ severity: "info", title: `Most common issue: ${byType[0].name}`, detail: `${byType[0].name} accounts for the largest share of requests this period.` });
      if (pmCompliance >= 90) recommendations.push({ severity: "positive", title: "Well maintained", detail: `Preventive maintenance is on track at ${pmCompliance}%.` });
    }

    return NextResponse.json({ scope: "company", companyName: profile.company?.name ?? null, overview, byType, byPriority, summary, recommendations, aiSource });
  } catch (e) {
    return apiError("Failed to build client report", 500, e);
  }
}
