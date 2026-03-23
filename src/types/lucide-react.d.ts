declare module "lucide-react" {
  import { FC, SVGProps } from "react";

  export interface LucideProps extends SVGProps<SVGSVGElement> {
    size?: number | string;
    absoluteStrokeWidth?: boolean;
  }

  type Icon = FC<LucideProps>;

  export const Loader2: Icon;
  export const Wrench: Icon;
  export const MessageCircle: Icon;
  export const CheckCircle2: Icon;
  export const AlertTriangle: Icon;
}