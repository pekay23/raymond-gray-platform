# Code Quality Standards

This document defines the quality bars for all code contributions to the Raymond Gray Platform.

## 🛡️ Type Safety & Validation

### 1. TypeScript (Strict)
- Use interfaces or types for all component props.
- Avoid `any` at all costs. Use `unknown` or generics if the type is truly dynamic.
- Ensure all Prisma models are correctly typed when used in helper functions.

### 2. API Route Validation (Zod)
All API routes must use **Zod** for request body and query parameter validation. This prevents malicious data from reaching the database and provides type safety within the handler.
```typescript
const schema = z.object({
  id: z.string().cuid(),
  status: z.enum(["PENDING", "ACTIVE", "COMPLETED"]),
});

export async function POST(req: Request) {
  const body = await req.json();
  const result = schema.safeParse(body);
  if (!result.success) return NextResponse.json(result.error, { status: 400 });
  // logic...
}
```

---

## 🧩 Component & Function Structure

### 1. Function Length
- **Limit**: Functions should ideally not exceed **50 lines**.
- **Strategy**: If a function grows too large (e.g., complex data aggregation or multi-step form handling), extract logic into separate helper files in `lib/` or sub-components.

### 2. Form Management
- Use **React Hook Form** combined with **Zod** for all forms.
- Lift state to the nearest common parent for multi-step forms.
- Ensure "Back" navigation preserves state.

### 3. Shared Logic Extraction
If you find yourself copying logic more than twice (e.g., role checks, price calculations, date formatting), extract it to `src/lib/`.

---

## 🆘 Error Handling

### 1. Error Boundaries
- Every route segment should have an `error.tsx` file to catch and display runtime errors gracefully without breaking the entire dashboard.
- Use `not-found.tsx` for dynamic routes that fail to fetch a record.

### 2. Centralized Error Handlers
Use a wrapper or higher-order function for API routes to catch Prisma or Network errors and return standardized JSON responses.

---

## 🧹 Code Cleanliness

### 1. Dead Code
- Use tools like `knip` or manual audits to remove unused exports and components.
- Do not leave commented-out code in the repository. Use Git history to retrieve old versions.

### 2. Hardcoded Values
- **Never** hardcode secret keys or API endpoints. Use `.env`.
- Move business logic constants (e.g., tax rates, service fees, status arrays) to a `src/lib/constants.ts` or a database-backed `SystemSettings` table.
