import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

export function CombatantActions({
  compact = false,
  ghost = false,
  onEdit,
  onPreview,
  onRemove,
}: {
  compact?: boolean;
  ghost?: boolean;
  onEdit?: () => void;
  onPreview?: () => void;
  onRemove?: () => void;
}) {
  return (
    <details className="relative">
      <summary
        className={[
          "inline-flex cursor-pointer list-none items-center gap-1 rounded-md px-2 text-sm text-surface-foreground transition hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 [&::-webkit-details-marker]:hidden",
          compact ? "h-7" : "h-8",
          ghost ? "border border-transparent bg-transparent" : "border border-border bg-surface",
        ].join(" ")}
      >
        <MoreHorizontal className="h-4 w-4" />
        <span className="sr-only">Actions</span>
      </summary>
      <div className="absolute right-0 z-20 mt-1 grid min-w-28 gap-1 rounded-md border border-border bg-card p-1 shadow-md">
        {onPreview ? (
          <button
            className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-surface-foreground transition hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
            type="button"
            onClick={onPreview}
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
        ) : null}
        {onEdit ? (
          <button
            className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-surface-foreground transition hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
            type="button"
            onClick={onEdit}
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        ) : null}
        {onRemove ? (
          <button
            className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-destructive transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
            type="button"
            onClick={onRemove}
          >
            <Trash2 className="h-4 w-4" />
            Remove
          </button>
        ) : null}
      </div>
    </details>
  );
}
