import React from "react";
import {
  Activity,
  Columns3,
  GripHorizontal,
  KeyRound,
  Keyboard,
  Layers,
  LayoutPanelTop,
  MonitorSmartphone,
  MousePointerClick,
  PanelTopOpen,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const ICON_BY_NAME: Readonly<Record<string, LucideIcon>> = {
  Columns3,
  LayoutPanelTop,
  MonitorSmartphone,
  PanelTopOpen,
  Search,
  Keyboard,
  Sparkles,
  GripHorizontal,
  Layers,
  Workflow,
  MousePointerClick,
  KeyRound,
  Terminal,
  SlidersHorizontal,
  ShieldCheck,
  Activity,
};

export interface FeatureIconProps {
  readonly name: string;
  readonly size?: "sm" | "md" | "lg";
}

const SIZE_SPEC = {
  sm: { box: "h-7 w-7 rounded-[8px]", px: 14 },
  md: { box: "h-9 w-9 rounded-[11px]", px: 18 },
  lg: { box: "h-12 w-12 rounded-[14px]", px: 22 },
} as const;

export const FeatureIcon: React.FC<FeatureIconProps> = ({
  name,
  size = "md",
}) => {
  const IconComp = ICON_BY_NAME[name] ?? Sparkles;
  const spec = SIZE_SPEC[size];

  return (
    <span
      data-testid="swb-feature-icon"
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 ${spec.box}`}
      style={{
        background: "linear-gradient(180deg, #1D1D1F 0%, #2C2C2E 100%)",
        boxShadow:
          "inset 0 1px 0.5px rgba(255,255,255,0.28), 0 6px 14px -4px rgba(15,23,42,0.2)",
      }}
    >
      <IconComp size={spec.px} strokeWidth={2.1} />
    </span>
  );
};
