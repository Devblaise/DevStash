import {
  Code,
  File,
  FileText,
  Folder,
  Image,
  Link as LinkIcon,
  MessageSquare,
  Terminal,
  type LucideIcon,
} from "lucide-react";

// Maps the lucide icon names stored in mock data to their components.
const ICONS: Record<string, LucideIcon> = {
  Code,
  MessageSquare,
  FileText,
  Terminal,
  File,
  Image,
  Link: LinkIcon,
};

interface TypeIconProps {
  name: string;
  color?: string;
  className?: string;
}

// Renders an item type's icon, optionally tinted with the type's color.
export function TypeIcon({ name, color, className }: TypeIconProps) {
  const Icon = ICONS[name] ?? Folder;
  return <Icon className={className} style={color ? { color } : undefined} />;
}
