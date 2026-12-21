import type { ReactNode } from "react";
import { InitialsAvatar } from "../../components/shared/displayPrimitives";

export function CombatantIdentity({
  avatarClassName,
  avatarSrc,
  compact,
  fallback,
  meta,
  name,
}: {
  avatarClassName: string;
  avatarSrc?: string;
  compact: boolean;
  fallback: string;
  meta: ReactNode;
  name: string;
}) {
  return (
    <>
      <InitialsAvatar
        className={avatarClassName}
        name={name || fallback}
        size={compact ? "sm" : "md"}
        src={avatarSrc}
      />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block text-xs text-muted-foreground">{meta}</span>
      </span>
    </>
  );
}
