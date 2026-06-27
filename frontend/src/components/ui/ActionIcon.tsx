import { Loader2, LucideIcon } from "lucide-react";

interface ActionIconProps {
  loading: boolean;
  icon: LucideIcon;
  className?: string;
}

/** Keeps a stable DOM node while toggling loading — avoids React insertBefore errors */
export default function ActionIcon({
  loading,
  icon: Icon,
  className = "w-4 h-4",
}: ActionIconProps) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden>
      <Loader2
        className={`absolute inset-0 ${className} animate-spin ${
          loading ? "opacity-100" : "opacity-0"
        }`}
      />
      <Icon className={`${className} ${loading ? "opacity-0" : "opacity-100"}`} />
    </span>
  );
}
