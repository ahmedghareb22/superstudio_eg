import {
  Camera,
  Film,
  Globe,
  Layers,
  Megaphone,
  Palette,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export interface ServiceIconProps {
  iconKey: string;
  className?: string;
}

export function ServiceIcon({ iconKey, className = "size-5" }: ServiceIconProps) {
  switch (iconKey) {
    case "palette":
      return <Palette className={className} aria-hidden="true" />;
    case "megaphone":
      return <Megaphone className={className} aria-hidden="true" />;
    case "film":
      return <Film className={className} aria-hidden="true" />;
    case "globe":
      return <Globe className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "camera":
      return <Camera className={className} aria-hidden="true" />;
    case "trending-up":
      return <TrendingUp className={className} aria-hidden="true" />;
    case "layers":
    default:
      return <Layers className={className} aria-hidden="true" />;
  }
}
