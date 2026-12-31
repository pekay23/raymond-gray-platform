import { NextResponse } from "next/server";
import { requireAuth, apiError } from "@/lib/api-helpers";
import { generateAIJson } from "@/lib/ai";

/**
 * AI Complaint Classification Endpoint
 *
 * Strategy:
 *  1. If any AI provider is configured (see src/lib/ai.ts), use the LLM to classify
 *  2. Otherwise, fall back to the deterministic keyword classifier
 *     so the portal always works without AI
 */

interface ClassificationResult {
  type: string;
  priority: string;
  score: number;
  department: string;
  sla: string;
  action: string;
}

// ────────────────────────────────────────────────
// Deterministic fallback classifier (from demo)
// ────────────────────────────────────────────────
function classifyWithKeywords(description: string, location: string): ClassificationResult {
  const t = `${description} ${location}`.toLowerCase();

  let type = "General Maintenance";
  let priority = "MEDIUM";
  let score = 55;
  let department = "Maintenance";
  let sla = "24 hours";
  let action = "Assign a general maintenance technician to inspect and resolve. Document findings and confirm resolution with the reporter.";

  if (/water|leak|pipe|pump|drain|flood|ceiling|stain|rain/.test(t)) {
    type = "Plumbing / Water Ingress";
    priority = /flood|leak|lift|electrical|ceiling/.test(t) ? "HIGH" : "MEDIUM";
    score = 82;
    department = "Technical + Housekeeping";
    sla = "4 hours";
    action = "Inspect the affected area, isolate any active water source, take before photos, and check adjacent areas. If ceiling or electrical exposure is present, escalate to Technical Supervisor.";
  }

  if (/lift|elevator/.test(t)) {
    type = "Lift / Vertical Transport";
    priority = "CRITICAL";
    score = 95;
    department = "Lift Contractor + Technical";
    sla = "Immediate / 1 hour";
    action = "Take the lift out of service if there is any safety concern, notify the approved lift contractor, place safety signage, and update residents. Supervisor approval required before returning to service.";
  }

  if (/fire|smoke|alarm|extinguisher/.test(t)) {
    type = "Fire & Life Safety";
    priority = "CRITICAL";
    score = 98;
    department = "HSE + Technical";
    sla = "Immediate";
    action = "Treat as a safety-critical issue. Inspect immediately, isolate risk where safe, notify the Estate Manager, record photos, and keep the ticket open until verified safe.";
  }

  if (/electric|light|power|socket|spark|db|breaker/.test(t)) {
    type = "Electrical";
    priority = /spark|shock|smoke|breaker/.test(t) ? "CRITICAL" : "HIGH";
    score = 88;
    department = "Electrical Technician";
    sla = "2 hours";
    action = "Assign a qualified electrical technician to inspect the affected circuit and isolate power if unsafe. Completion requires test result notes and photo evidence.";
  }

  if (/clean|dirty|rubbish|waste|smell|odor|bin/.test(t)) {
    type = "Housekeeping / Waste";
    priority = /smell|waste|overflow/.test(t) ? "MEDIUM" : "LOW";
    score = 64;
    department = "Housekeeping";
    sla = "8 hours";
    action = "Deploy housekeeping team to the area. Photograph the issue, clean or remove waste, and confirm with the reporter. Schedule additional collection if recurring.";
  }

  if (/security|gate|visitor|access|cctv|camera/.test(t)) {
    type = "Security / Access Control";
    priority = "HIGH";
    score = 80;
    department = "Security Supervisor";
    sla = "2 hours";
    action = "Dispatch security supervisor. Check access logs, inspect hardware, and update the control room. If a breach is suspected, escalate immediately to Estate Manager.";
  }

  if (/pest|cockroach|rat|mice|insect|termite/.test(t)) {
    type = "Pest Control";
    priority = "MEDIUM";
    score = 70;
    department = "Housekeeping + External Contractor";
    sla = "24 hours";
    action = "Inspect the reported area, identify pest type, and schedule pest control contractor. Apply interim measures if infestation is visible.";
  }

  if (/noise|loud|disturbance|music|party/.test(t)) {
    type = "Noise / Nuisance";
    priority = "LOW";
    score = 50;
    department = "Security + Management";
    sla = "4 hours";
    action = "Log the complaint, dispatch security to assess, and issue a polite notice to the source if identified. Escalate to management if recurring.";
  }

  return { type, priority, score, department, sla, action };
}

// ────────────────────────────────────────────────
// LLM-based classifier (provider-agnostic — see src/lib/ai.ts)
// ────────────────────────────────────────────────
async function classifyWithLLM(description: string, location: string): Promise<ClassificationResult | null> {
  const systemPrompt = `You are an AI assistant for a facilities management company in Ghana. Classify incoming estate/building complaints.

Given a complaint description and location, return a JSON object with exactly these fields:
- type: the category (e.g., "Plumbing / Water Ingress", "Electrical", "Lift / Vertical Transport", "Fire & Life Safety", "Housekeeping / Waste", "Security / Access Control", "Pest Control", "Noise / Nuisance", "Carpentry", "Mechanical", "General Maintenance")
- priority: one of "LOW", "MEDIUM", "HIGH", "CRITICAL"
- score: an integer 0-100 indicating urgency/confidence
- department: the team to assign (e.g., "Maintenance", "Electrical Technician", "HSE + Technical")
- sla: response time expectation (e.g., "Immediate", "2 hours", "24 hours")
- action: a 1-2 sentence recommended action for the supervisor

Consider safety implications — anything involving fire, lifts, electrical sparks, or flooding should be CRITICAL or HIGH priority.
Return ONLY the JSON object, no other text.`;

  const parsed = await generateAIJson<Partial<ClassificationResult>>({
    system: systemPrompt,
    prompt: `Complaint: "${description}"\nLocation: "${location || "Not specified"}"`,
    temperature: 0.2,
    maxTokens: 300,
  });

  if (!parsed) return null;

  return {
    type: parsed.type || "General Maintenance",
    priority: parsed.priority || "MEDIUM",
    score: Math.min(100, Math.max(0, parseInt(String(parsed.score), 10) || 55)),
    department: parsed.department || "Maintenance",
    sla: parsed.sla || "24 hours",
    action: parsed.action || "Assign a technician to inspect and resolve.",
  };
}

export async function POST(req: Request) {
  const r = await requireAuth();
  if ("error" in r) return r.error;

  try {
    const { description, location } = await req.json();

    if (!description) return apiError("Description is required", 400);

    // Try LLM first, fall back to keywords
    let result = await classifyWithLLM(description, location || "");
    let source: "ai" | "rules" = "ai";

    if (!result) {
      result = classifyWithKeywords(description, location || "");
      source = "rules";
    }

    return NextResponse.json({
      ...result,
      source,
    });
  } catch (e) {
    return apiError("Classification failed", 500, e);
  }
}
