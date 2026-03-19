import { z } from "zod";

export const themeDataSchema = z.object({
  light: z.record(z.string(), z.string()),
  dark: z.record(z.string(), z.string()),
});

export type ThemeDataInput = z.infer<typeof themeDataSchema>;
