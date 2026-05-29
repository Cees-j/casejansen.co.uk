import { initials, avatarColor } from "@barber/lib/avatar";
import { cn } from "@barber/lib/utils";

export function InitialsAvatar({
  name,
  size = "md",
  className,
}: {
  name: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const sizes = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-base",
    xl: "h-20 w-20 text-xl",
  };
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full font-semibold tracking-tight",
        avatarColor(name),
        sizes[size],
        className
      )}
    >
      {initials(name)}
    </div>
  );
}
