import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireStaffCapability, apiError } from "@/lib/api-helpers";
import { generateAIJson, isAIConfigured } from "@/lib/ai";

interface Recommendation {
  severity: "critical" | "warning" | "info" | "positive";
  title: string;
  detail: string;
}

const SEVERITIES: Recommendation["severity"][] = ["critical", "warning", "info", "positive"];

function normalizeRecommendations(raw: unknown): Recommendation[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => typeof r === "object" && r !== null)
    .map((r) => ({
      severity: SEVERITIES.includes(r.severity as Recommendation["severity"])
        ? (r.severity as Recommendation["severity"])
        : "info",
      title: String(r.title || "").slice(0, 120),
      detail: String(r.detail || "").slice(0, 400),
    }))
    .filter((r) => r.title && r.detail)
    .slice(0, 6);
}

export async function GET() {
  const r = await requireStaffCapability("reports");
  if ("error" in r) return r.error;

  try {
    const now = new Date();
    const monthAgo = new Date(now);
    monthAgo.setDate(now.getDate() - 30);

    const [
      totalComplaints,
      aiClassified,
      byTypeRaw,
      byPriorityRaw,
      byDeptRaw,
      resolvedCount,
      lastMonthCount,
      aiScoreAgg,
      pmTotal,
      pmDone,
      pmOverdue,
    ] = await Promise.all([
      prisma.complaint.count(),
      prisma.complaint.count({ where: { aiScore: { not: null } } }),
      prisma.complaint.groupBy({ by: ["type"], _count: { _all: true } }),
      prisma.complaint.groupBy({ by: ["priority"], _count: { _all: true } }),
      prisma.complaint.groupBy({ by: ["aiDepartment"], _count: { _all: true } }),
      prisma.complaint.count({ where: { status: "RESOLVED" } }),
      prisma.complaint.count({ where: { createdAt: { gte: monthAgo } } }),
      prisma.complaint.aggregate({ _avg: { aiScore: true } }),
      prisma.preventiveMaintenance.count(),
      prisma.preventiveMaintenance.count({ where: { status: "DONE" } }),
      prisma.preventiveMaintenance.count({ where: { status: "OVERDUE" } }),
    ]);

    const byType = byTypeRaw
      .map((t) => ({ name: t.type || "Unclassified", value: t._count._all }))
      .sort((a, b) => b.value - a.value);
    const byPriority = byPriorityRaw.map((p) => ({ name: p.priority, value: p._count._all }));
    const topDepartments = byDeptRaw
      .filter((d) => d.aiDepartment)
      .map((d) => ({ name: d.aiDepartment as string, value: d._count._all }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const pmCompliance = pmTotal > 0 ? Math.round((pmDone / pmTotal) * 100) : 0;
    const avgConfidence = Math.round(aiScoreAgg._avg.aiScore ?? 0);
    const resolutionRate = totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0;

    const overview = {
      totalComplaints,
      aiClassified,
      avgConfidence,
      lastMonthCount,
      resolutionRate,
      pmCompliance,
      pmOverdue,
    };

    // ── AI recommendations from the REAL aggregated stats ──
    let recommendations: Recommendation[] = [];
    let aiSource: "ai" | "rules" = "rules";

    const statsForAI = { overview, byType, byPriority, topDepartments };

    if (await isAIConfigured()) {
      const parsed = await generateAIJson<{ recommendations?: unknown }>({
        system: `You are an estate/facilities management analyst for a company in Ghana. You are given real aggregated complaint and preventive-maintenance statistics. Produce concise, actionable recommendations for the estate manager.

Return ONLY a JSON object of this exact shape:
{ "recommendations": [ { "severity": "critical|warning|info|positive", "title": "short title", "detail": "1-2 sentence actionable recommendation grounded in the numbers" } ] }

Rules:
- 3 to 5 recommendations.
- Ground every recommendation in the provided numbers (cite the relevant figure).
- Use "critical" for safety/SLA breaches, "warning" for risks/trends, "info" for opportunities, "positive" for things going well.
- No markdown, no text outside the JSON.`,
        prompt: `Here are this estate's real statistics:\n${JSON.stringify(statsForAI, null, 2)}`,
        temperature: 0.5,
        maxTokens: 800,
      });

      const fromAI = normalizeRecommendations(parsed?.recommendations);
      if (fromAI.length > 0) {
        recommendations = fromAI;
        aiSource = "ai";
      }
    }

    if (recommendations.length === 0) {
      recommendations = buildFallbackRecommendations(overview, byType, byPriority);
    }

    return NextResponse.json({
      overview,
      byType,
      byPriority,
      topDepartments,
      recommendations,
      aiSource,
      generatedAt: now.toISOString(),
    });
  } catch (e) {
    return apiError("Failed to build AI report", 500, e);
  }
}

// Deterministic recommendations used when no AI provider is configured / available.
function buildFallbackRecommendations(
  overview: { pmOverdue: number; pmCompliance: number; resolutionRate: number; totalComplaints: number },
  byType: Array<{ name: string; value: number }>,
  byPriority: Array<{ name: string; value: number }>
): Recommendation[] {
  const recs: Recommendation[] = [];
  const critical = byPriority.find((p) => p.name === "CRITICAL")?.value ?? 0;

  if (critical > 0) {
    recs.push({
      severity: "critical",
      title: "Critical complaints need attention",
      detail: `There ${critical === 1 ? "is" : "are"} ${critical} complaint${critical === 1 ? "" : "s"} flagged CRITICAL. Prioritise dispatch and verify SLA compliance for these.`,
    });
  }
  if (overview.pmOverdue > 0) {
    recs.push({
      severity: "warning",
      title: "Overdue preventive maintenance",
      detail: `${overview.pmOverdue} PM task${overview.pmOverdue === 1 ? " is" : "s are"} overdue. Reschedule to avoid reactive breakdowns.`,
    });
  }
  if (byType[0]) {
    recs.push({
      severity: "info",
      title: `Most common issue: ${byType[0].name}`,
      detail: `${byType[0].name} accounts for the largest share of complaints (${byType[0].value}). Consider a root-cause review or targeted PM in this category.`,
    });
  }
  if (overview.pmCompliance >= 90) {
    recs.push({
      severity: "positive",
      title: "Strong PM compliance",
      detail: `Preventive maintenance completion is at ${overview.pmCompliance}%. Maintain current scheduling cadence.`,
    });
  } else if (overview.totalComplaints > 0) {
    recs.push({
      severity: "info",
      title: "Resolution rate",
      detail: `${overview.resolutionRate}% of complaints are resolved. Review open items to improve throughput.`,
    });
  }

  return recs.slice(0, 5);
}
