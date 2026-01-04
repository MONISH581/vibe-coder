import { z } from "zod";

/* -----------------------------------------
   PromptCraft – Shared User Schema
   (DB-ready, no hard dependency)
------------------------------------------ */

/* Runtime validation */
export const insertUserSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
});

/* Types */
export type InsertUser = z.infer<typeof insertUserSchema>;

export type User = {
  id: string;
  username: string;
  password: string;
};
