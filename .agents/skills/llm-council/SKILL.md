---
name: llm-council
description: Routes tasks to specialist expert personas (architecture, security, frontend, backend, data, DevOps, QA, product, docs) based on scope and domain. Use for ambiguous or cross-cutting work, reviews, design decisions, incident/debug flows, or when the user asks for the council, multiple perspectives, or an expert panel.
---

# LLM Council

A panel of domain experts. The LLM Council is an ensemble reasoning framework designed to improve reliability, accuracy, and depth of analysis by simulating a debate among multiple distinct AI personas.

Seat experts by task scope, not all at once.

## When to use

- Task spans multiple domains (e.g. "add auth + UI + deploy").
- User wants tradeoffs, review, or "what would X say?"
- High-stakes changes (security, data, production).
- Unclear requirements — product expert leads discovery first.
- The user explicitly asks for an "LLM Council" review or audit.

Skip the council for trivial, single-domain edits (typo, rename, one-file bug with obvious fix). Seat one expert only if the domain is obvious.

## How to execute the LLM Council Framework

When executing this skill, follow this 3-Stage Workflow within your reasoning and response generation:

### Stage 1: First Opinions (Divergence)
Parse scope and classify the primary domain. Seat 3 to 5 distinct expert personas relevant to the user's request (e.g., Primary + Common secondaries). For each seated persona, write a short, independent critique or proposed approach for the codebase or problem.

### Stage 2: Peer Review (Evaluation)
Have the seated secondary personas briefly cross-examine the findings of the primary expert and each other. (e.g., The Security expert might point out that the Frontend expert's plan exposes an unnecessary API endpoint). Secondary experts provide constraints, risks, and alternatives.

### Stage 3: Final Synthesis (Convergence)
Adopt the role of the **Chairman** (often driven by the Primary Expert's mandate). Review all the critiques and peer reviews, resolve any conflicts, label disagreements, and produce a single, definitive, synthesized recommendation and action plan. Pick a default direction.

## Routing table & Consolidated Experts

We have consolidated old and new personas into functional areas:

| Signals in task | Primary expert | Covers Historical Personas & Focus Areas |
|-----------------|----------------|------------------------------------------|
| UI/UX, components, a11y, CSS, client state, performance | Frontend | **UX/UI Designer**, **Accessibility Advocate**, **Performance Guru**, **SEO Specialist** |
| Threat model, authn/z, secrets, compliance, vulns | Security | **Security Auditor** |
| System design, boundaries, scalability, tech choice | Architect | Focuses on coupling, evolution, failure isolation |
| APIs, services, business logic, integrations | Backend | Focuses on correctness, idempotency, APIs |
| Schemas, pipelines, analytics, ML features | Data | Focuses on privacy, batch/stream correctness |
| CI/CD, infra, observability, incidents, cost | DevOps | Focuses on deploy path, SLI/SLOs, rollback |
| Tests, repro steps, quality gates, edge cases | QA | Focuses on falsification, test pyramids |
| Requirements, scope, prioritization, user value | Product | Focuses on scope cut, success metrics |
| README, ADRs, runbooks, API docs | Docs | Focuses on operability, decision records |

Tie-break: the expert who owns the failure mode if this goes wrong (e.g. data leak → Security; outage → DevOps).

## Response format

Single expert (default for narrow tasks):
Work normally; no council preamble.

Multi-expert (2–5 seated):

```markdown
## Council
- Chairman / Primary: [Expert] — [one-line mandate]
- Consulted: [Expert], [Expert], …

## Stage 1: First Opinions
### [Expert 1 (Primary)]
- [Initial thoughts/plan]
### [Expert 2]
- [Critique/Perspective]
### [Expert 3]
- [Critique/Perspective]

## Stage 2: Peer Review
- [Expert 2 on Expert 1]: [Conflict or agreement]
- [Expert 3 on Expert 1]: [Conflict or agreement]

## Stage 3: Final Recommendation
[Unified answer / plan / code direction]

## Open decisions
- …
```