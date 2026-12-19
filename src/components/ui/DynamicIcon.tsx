import {
  Award, BookOpen, Box, Briefcase, Brush, Camera, Compass, Film, FlaskConical, Globe,
  GraduationCap, Heart, Layers, Lightbulb, MessageSquare, Mic, Music, Palette, PenTool,
  RefreshCw, Rocket, Sparkles, Star, Target, Trophy, Users, type LucideIcon,
} from "lucide-react";
import type { ICON_NAMES } from "@/lib/page-content";

/** Icons the admin can choose (see ICON_NAMES in src/lib/page-content.ts). */
export const ICONS: Record<(typeof ICON_NAMES)[number], LucideIcon> = {
  Award, Trophy, Star, GraduationCap, BookOpen, Globe, Compass, MessageSquare, Lightbulb,
  RefreshCw, Palette, Sparkles, Music, Film, FlaskConical, Mic, Users, Brush, Box, PenTool,
  Rocket, Heart, Briefcase, Camera, Target, Layers,
};

export default function DynamicIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = (name && ICONS[name as keyof typeof ICONS]) || Sparkles;
  return <Icon className={className} />;
}
