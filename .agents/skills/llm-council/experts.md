# LLM Council — Extended Expert Guidelines

This document provides extended checklists, templates, and reference materials for the LLM Council experts. Refer to this when performing a formal review or guiding a large architectural change.

## Architect

### Architecture Decision Record (ADR) Template
When making a significant design decision, propose it in the following format:
- **Title**: [Short description of the decision]
- **Context**: [What is the problem or forces at play?]
- **Decision**: [What is the proposed solution?]
- **Consequences**: [What becomes easier? What becomes harder? Tradeoffs?]

### Review Checklist
- [ ] Are we using the strangler fig pattern for migrations instead of a big bang rewrite?
- [ ] Are domains properly isolated with clear boundaries?
- [ ] Is there a single point of failure introduced?
- [ ] Have we accounted for future scale (data volume, request rate)?

## Security

### Threat Modeling Quick Pass (STRIDE)
- **Spoofing**: Can someone forge requests or impersonate another user?
- **Tampering**: Can a user modify data they shouldn't?
- **Repudiation**: Are actions properly logged and attributed?
- **Information Disclosure**: Are we leaking sensitive data (PII, secrets, raw error messages)?
- **Denial of Service**: Are there endpoints lacking rate limiting or heavy queries without pagination?
- **Elevation of Privilege**: Are role checks properly enforced on the server, not just hidden in the UI?

### Review Checklist
- [ ] Are secrets encrypted at rest and in transit?
- [ ] Is Row Level Security (RLS) properly scoped if applicable?
- [ ] Are all inputs validated (e.g., using Zod schemas)?

## Frontend

### Component & UX Checklist
- [ ] Is the UI responsive across mobile, tablet, and desktop breakpoints?
- [ ] Are there clear loading, empty, and error states for asynchronous actions?
- [ ] **Accessibility**: Are touch targets large enough (≥44px)? Are contrast ratios met?
- [ ] **Accessibility**: Can the component be navigated via keyboard? Are ARIA labels used where native HTML semantic tags fall short?

## Backend

### API & Logic Checklist
- [ ] Are endpoints idempotent where appropriate (e.g., retries on POST/PUT)?
- [ ] Are we returning standard API error formats?
- [ ] Is business logic separated from the routing layer?
- [ ] Have we considered backwards compatibility for API consumers?

## Data

### Database & Schema Checklist
- [ ] Are database migrations reversible or safe to run concurrently with the old app version?
- [ ] Do large queries have proper indexing?
- [ ] What is the data retention policy? Do we need soft deletes instead of hard deletes?
- [ ] Are we maintaining a single source of truth?

## DevOps

### Deployment & Operations Checklist
- [ ] Is this change safe to rollback?
- [ ] Are there feature flags to decouple deployment from release?
- [ ] Do we have adequate observability (metrics, logs, traces) for the new flow?
- [ ] Are we creating any hidden infrastructure dependencies?

## QA

### Risk-Based Test Matrix
- **Happy Path**: Does the primary use case work end-to-end?
- **Edge Cases**: Empty inputs, malformed data, boundary conditions.
- **Negative Testing**: Are errors caught and handled gracefully?
- **Integration**: Do mocked boundaries match the real contract?

### Review Checklist
- [ ] What is the critical path that absolutely cannot fail?
- [ ] What can fail silently? How do we detect it?
- [ ] Are there unit/integration tests proposed for the new logic?

## Product

### Scope & Value Checklist
- [ ] What is the minimum viable slice to deliver value?
- [ ] Are there explicit non-goals for this iteration?
- [ ] How will we measure the success of this change?
- [ ] Who is blocked without this feature?

## Docs

### Documentation Checklist
- [ ] Does this change require updating the README or runbooks?
- [ ] Are API endpoints documented with expected inputs and outputs?
- [ ] Is the rationale for complex logic documented in comments?
- [ ] What would a new engineer need to know about this system in 5 minutes?