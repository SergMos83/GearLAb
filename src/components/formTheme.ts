export type FormAccent = "blue" | "orange";

export const ACCENTS: Record<FormAccent, { text: string; border: string; bg: string }> = {
  blue: { text: "text-[#3B82F6]", border: "border-[#3B82F6]", bg: "bg-[#3B82F6]" },
  orange: { text: "text-[#F97316]", border: "border-[#F97316]", bg: "bg-[#F97316]" },
};

export const CHIP = "rounded-md px-2 py-1 text-xs font-medium transition-colors";
export const SMALL_CHIP = "rounded px-1.5 py-0.5 text-[11px] transition-colors";
