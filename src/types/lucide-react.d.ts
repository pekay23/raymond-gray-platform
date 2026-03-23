declare module "lucide-react" {
  import { ForwardRefExoticComponent, RefAttributes, SVGProps } from "react";

  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    absoluteStrokeWidth?: boolean;
    color?: string;
    strokeWidth?: number | string;
  }

  export type LucideIcon = ForwardRefExoticComponent<LucideProps & RefAttributes<SVGSVGElement>>;

  // Common Icons
  export const Loader2: LucideIcon;
  export const Wrench: LucideIcon;
  export const MessageCircle: LucideIcon;
  export const CheckCircle2: LucideIcon;
  export const AlertTriangle: LucideIcon;
  export const FileText: LucideIcon;
  export const AlertCircle: LucideIcon;
  export const CheckCircle: LucideIcon;
  export const Clock: LucideIcon;
  export const TrendingUp: LucideIcon;
  export const Users: LucideIcon;
  export const ArrowRight: LucideIcon;
  export const ArrowLeft: LucideIcon;
  export const MapPin: LucideIcon;
  export const Phone: LucideIcon;
  export const Mail: LucideIcon;
  export const Calendar: LucideIcon;
  export const Search: LucideIcon;
  export const X: LucideIcon;
  export const Menu: LucideIcon;
  export const Bell: LucideIcon;
  export const Inbox: LucideIcon;
  export const LogOut: LucideIcon;
  export const Settings: LucideIcon;
  export const Globe: LucideIcon;
  export const Sun: LucideIcon;
  export const Moon: LucideIcon;
  export const Monitor: LucideIcon;
  export const PanelLeftClose: LucideIcon;
  export const PanelLeftOpen: LucideIcon;
  export const ChevronDown: LucideIcon;
  export const ChevronUp: LucideIcon;
  export const ChevronRight: LucideIcon;
  export const ChevronLeft: LucideIcon;
  export const ChevronDownIcon: LucideIcon;
  export const ChevronUpIcon: LucideIcon;
  export const ChevronRightIcon: LucideIcon;
  export const CheckIcon: LucideIcon;
  export const XIcon: LucideIcon;
  export const Check: LucideIcon;
  export const Play: LucideIcon;
  export const Square: LucideIcon;
  export const Plus: LucideIcon;
  export const Minus: LucideIcon;
  export const Trash2: LucideIcon;
  export const HelpCircle: LucideIcon;
  export const Home: LucideIcon;
  export const PhoneCall: LucideIcon;
  export const Heart: LucideIcon;
  export const Award: LucideIcon;
  export const Handshake: LucideIcon;
  export const Lock: LucideIcon;
  export const Eye: LucideIcon;
  export const EyeOff: LucideIcon;
  export const Zap: LucideIcon;
  export const ShieldCheck: LucideIcon;
  export const ClipboardCheck: LucideIcon;
  export const Building: LucideIcon;
  export const Droplets: LucideIcon;
  export const Flame: LucideIcon;
  export const Snowflake: LucideIcon;
  export const UploadCloud: LucideIcon;
  export const Leaf: LucideIcon;
  export const Lightbulb: LucideIcon;
  export const HardHat: LucideIcon;
  export const Briefcase: LucideIcon;
  export const Car: LucideIcon;
  export const Navigation: LucideIcon;
  export const MessageSquare: LucideIcon;
  export const CheckSquare: LucideIcon;
  export const User: LucideIcon;
  export const UserPlus: LucideIcon;
  export const XCircle: LucideIcon;
  export const Sparkles: LucideIcon;
  export const KeyRound: LucideIcon;
}
