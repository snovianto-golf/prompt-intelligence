/**
 * PromptTypeBadge — Color-coded badge for detected prompt type.
 * Each type has a distinct accent color for quick visual identification.
 */

interface PromptTypeBadgeProps {
  type: string;
  size?: "sm" | "md";
}

const TYPE_COLORS: Record<string, string> = {
  "Content Creation":  "#16a34a",
  "Education":         "#2563eb",
  "Programming":       "#7c3aed",
  "Research":          "#4338ca",
  "Business":          "#ea580c",
  "Creative Writing":  "#db2777",
  "Data Analysis":     "#0d9488",
  "Customer Support":  "#d97706",
  "General":           "#6b7280",
};

const TYPE_ICONS: Record<string, string> = {
  "Content Creation":  "✍",
  "Education":         "📚",
  "Programming":       "⌨",
  "Research":          "🔬",
  "Business":          "📊",
  "Creative Writing":  "✨",
  "Data Analysis":     "📈",
  "Customer Support":  "💬",
  "General":           "◆",
};

export default function PromptTypeBadge({ type, size = "md" }: PromptTypeBadgeProps) {
  const color = TYPE_COLORS[type] ?? TYPE_COLORS["General"];
  const icon = TYPE_ICONS[type] ?? TYPE_ICONS["General"];

  const padding = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono font-semibold uppercase tracking-widest border-[2px] ${padding}`}
      style={{
        color,
        borderColor: color,
        backgroundColor: `${color}15`,
      }}
    >
      <span>{icon}</span>
      {type}
    </span>
  );
}
