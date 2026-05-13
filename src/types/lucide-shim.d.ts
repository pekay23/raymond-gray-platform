import 'lucide-react';
import { ForwardRefExoticComponent, RefAttributes, SVGProps } from 'react';

type LucideIcon = ForwardRefExoticComponent<SVGProps<SVGSVGElement> & { size?: number | string; absoluteStrokeWidth?: boolean } & RefAttributes<SVGSVGElement>>;

declare module 'lucide-react' {
  export const Box: LucideIcon;
  export const LayoutGrid: LucideIcon;
  export const DollarSign: LucideIcon;
  export const MoreHorizontal: LucideIcon;
  export const PieChart: LucideIcon;
  export const CalendarRange: LucideIcon;
  export const Ban: LucideIcon;
  export const Coffee: LucideIcon;
  export const Receipt: LucideIcon;
  export const Wallet: LucideIcon;
  export const BarChart3: LucideIcon;
  export const Grid: LucideIcon;
  export const Tag: LucideIcon;
  export const AlignLeft: LucideIcon;
  export const Download: LucideIcon;
}
