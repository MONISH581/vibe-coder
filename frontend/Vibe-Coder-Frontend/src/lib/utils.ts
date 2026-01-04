import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/* -----------------------------------------
   PromptCraft – Classname Utility
   Combines conditional classes + Tailwind
------------------------------------------ */

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
