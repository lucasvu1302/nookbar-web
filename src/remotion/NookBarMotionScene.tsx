import React from "react";
import {
  Activity,
  Folder,
  Globe,
  KeyRound,
  Layers,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wifi,
} from "lucide-react";
import { NookBarStatusGlyph } from "../components/NookBarBrandMark";
import type { Locale, ShowcaseSceneKind } from "../data/schema";

export const REMOTION_FPS = 30;
export const REMOTION_WIDTH = 960;
export const REMOTION_HEIGHT = 540;
export const REMOTION_DURATION_FRAMES = 180;
export const REMOTION_HERO_DURATION_FRAMES = 240;

export type StageDisplayMode = "notch" | "external";
export type StageSurfaceLook = "macos" | "split" | "pills";

const SWB_ACCENT = "#0071E3";
const SWB_ACCENT_LIGHT = "#7CC0FF";
const SWB_INK = "#1D1D1F";
const SWB_MUTED = "#515154";

export interface SceneVisualProps {
  readonly sceneKind: ShowcaseSceneKind;
  readonly locale: Locale;
  readonly frame: number;
  readonly fps: number;
  readonly displayMode?: StageDisplayMode;
  readonly surfaceLook?: StageSurfaceLook;
  readonly notchBlackout?: boolean;
}

export interface HeroVisualProps {
  readonly locale: Locale;
  readonly frame: number;
  readonly fps: number;
  readonly displayMode?: StageDisplayMode;
  readonly surfaceLook?: StageSurfaceLook;
  readonly notchBlackout?: boolean;
}

export interface NookBarMotionInputProps {
  readonly variant?: "hero" | "feature";
  readonly sceneKind: ShowcaseSceneKind;
  readonly locale: Locale;
  readonly displayMode?: StageDisplayMode;
  readonly surfaceLook?: StageSurfaceLook;
  readonly notchBlackout?: boolean;
}

/** Picks the page language's text: every visible string in a scene goes through it (R5). */
function pick(isVi: boolean, vi: string, en: string): string {
  return isVi ? vi : en;
}

function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

function progressInRange(frame: number, start: number, end: number): number {
  return clamp01((frame - start) / Math.max(1, end - start));
}

function smoothStep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * smoothStep(t);
}

/**
 * Authentic macOS 26 Window Titlebar with true `#FF5F57` / `#FEBC2E` / `#28C840` traffic lights
 * matching `switchboard/web/src/remotion/desktop-surfaces.tsx`.
 */
const MacWindowHeader: React.FC<{
  readonly title: string;
  readonly badge: string;
  /** The badge reads out a value that moves with the frame, no claim of its own (R1). */
  readonly live?: boolean;
}> = ({ title, badge, live = false }) => (
  <div
    data-macos-traffic-lights="true"
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      height: 30,
      padding: "0 14px",
      backgroundColor: "rgba(248, 249, 251, 0.92)",
      borderBottom: "0.5px solid rgba(0, 0, 0, 0.09)",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
      <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FF5F57", border: "0.5px solid rgba(0,0,0,0.14)" }} />
      <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#FEBC2E", border: "0.5px solid rgba(0,0,0,0.14)" }} />
      <span style={{ width: 10, height: 10, borderRadius: "50%", backgroundColor: "#28C840", border: "0.5px solid rgba(0,0,0,0.14)" }} />
      <span style={{ marginLeft: 6, fontSize: 11, fontWeight: 600, color: SWB_INK }}>
        {title}
      </span>
    </div>
    <span
      data-claims-ignore={live ? "" : undefined}
      style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 10, fontWeight: 600, color: SWB_ACCENT }}
    >
      {badge}
    </span>
  </div>
);

/**
 * Frosted macOS Dock peeking at the bottom of the screen for spatial depth
 * matching `MacDesktopDock` in `switchboard/web/src/remotion/desktop-surfaces.tsx`.
 */
const MacDesktopDock: React.FC<{ readonly statusText: string }> = ({
  statusText,
}) => {
  const dockColors = [
    "#0071E3",
    "#0EA5E9",
    "#18181B",
    "#64748B",
    "#3898FF",
    "#10B981",
    "#1D1D1F",
  ];
  const dockIcons = [
    Folder,
    Globe,
    Terminal,
    Settings,
    Sparkles,
    ShieldCheck,
    Search,
  ];

  return (
    <div
      data-macos-dock="true"
      style={{
        position: "relative",
        zIndex: 12,
        paddingBottom: 10,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 7,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "4px 14px",
          borderRadius: 999,
          backgroundColor: "rgba(255, 255, 255, 0.78)",
          border: "0.5px solid rgba(255, 255, 255, 0.9)",
          boxShadow: "0 6px 20px rgba(15, 23, 42, 0.08)",
          fontSize: 10.5,
          fontWeight: 500,
          color: SWB_INK,
        }}
      >
        {statusText}
      </div>
      <div
        style={{
          padding: "5px 8px",
          borderRadius: 16,
          backgroundColor: "rgba(255, 255, 255, 0.54)",
          border: "0.5px solid rgba(255, 255, 255, 0.78)",
          boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
          display: "flex",
          gap: 7,
        }}
      >
        {dockIcons.map((IconItem, idx) => (
          <span
            key={idx}
            style={{
              width: 25,
              height: 25,
              borderRadius: 7,
              backgroundColor: dockColors[idx],
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.38), 0 2px 5px rgba(0,0,0,0.16)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
            }}
          >
            <IconItem size={13} strokeWidth={2} />
          </span>
        ))}
      </div>
    </div>
  );
};

const PointerCursor: React.FC<{
  readonly x: number;
  readonly y: number;
  readonly clicking: boolean;
  readonly label?: string;
}> = ({ x, y, clicking, label }) => (
  <div
    aria-hidden="true"
    style={{
      position: "absolute",
      left: `${x.toFixed(1)}%`,
      top: `${y.toFixed(1)}%`,
      transform: `translate(-4px, -4px) scale(${clicking ? 0.88 : 1})`,
      pointerEvents: "none",
      zIndex: 30,
      display: "flex",
      alignItems: "center",
      gap: 6,
    }}
  >
    {clicking && (
      <span
        style={{
          position: "absolute",
          left: -8,
          top: -8,
          width: 26,
          height: 26,
          borderRadius: "50%",
          border: `2px solid ${SWB_ACCENT}`,
          backgroundColor: "rgba(0, 113, 227, 0.18)",
        }}
      />
    )}
    <svg width="20" height="24" viewBox="0 0 20 24" fill="none">
      <path
        d="M2 2L17 12.5L10.2 13.8L13.5 21L10.3 22.4L7 15.2L2 19.2V2Z"
        fill="#FFFFFF"
        stroke="#1D1D1F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
    {label && (
      <span
        style={{
          padding: "2.5px 8px",
          borderRadius: 999,
          backgroundColor: "rgba(29, 29, 31, 0.92)",
          color: "#FFFFFF",
          fontSize: 9.5,
          fontWeight: 600,
          whiteSpace: "nowrap",
          boxShadow: "0 6px 16px rgba(15, 23, 42, 0.18)",
        }}
      >
        {label}
      </span>
    )}
  </div>
);

function computeCursorTrajectory(
  sceneKind: ShowcaseSceneKind,
  f: number,
  isVi: boolean,
): { x: number; y: number; clicking: boolean; tag: string } {
  const t = (vi: string, en: string) => pick(isVi, vi, en);
  const wave = 0.5 + 0.5 * Math.sin((f / 180) * Math.PI * 2);
  const clicking = (f >= 38 && f <= 52) || (f >= 112 && f <= 126);

  switch (sceneKind) {
    case "zones-spanning":
      return { x: lerp(80, 72, wave), y: lerp(15, 8, wave), clicking, tag: f < 90 ? t("Hiện vùng Ẩn", "Reveal Hidden") : t("Tự thu gọn sau 5 s", "Auto-collapse 5 s") };
    case "retina-zone-wells":
      return { x: lerp(42, 68, wave), y: lerp(38, 52, wave), clicking, tag: t("Kéo mục", "Drag item") };
    case "notch-displays":
      return { x: lerp(54, 70, wave), y: lerp(12, 44, wave), clicking, tag: f < 90 ? t("Đệm 48 pt", "48 pt clearance") : t("Màn hình 2560 pt", "2560 pt display") };
    case "secondary-bar":
      return { x: lerp(74, 46, wave), y: lerp(10, 34, wave), clicking, tag: f < 115 ? t("Bấm thay bạn", "Click for you") : t("Đóng sau 350 ms", "350 ms dismiss") };
    case "quick-search":
      return { x: lerp(62, 50, wave), y: lerp(42, 56, wave), clicking, tag: f < 110 ? t("Return · Mở", "Return · Open") : t("← → Duyệt", "← → Navigate") };
    case "global-shortcuts":
      return { x: lerp(38, 70, wave), y: lerp(40, 56, wave), clicking, tag: t("Phím tắt toàn cục", "Global shortcut") };
    case "menu-bar-style":
      return { x: lerp(30, 74, wave), y: lerp(52, 36, wave), clicking, tag: t("Đổi kiểu", "Switch look") };
    case "spacers-groups-widgets":
      return { x: lerp(36, 66, wave), y: lerp(42, 12, wave), clicking, tag: t("Nhóm (3)", "Group (3)") };
    case "profiles-focus":
      return { x: lerp(32, 68, wave), y: lerp(46, 50, wave), clicking, tag: t("Đổi hồ sơ", "Switch profile") };
    case "smart-rules":
      return { x: lerp(40, 72, wave), y: lerp(42, 58, wave), clicking, tag: t("Duyệt lệnh", "Approve command") };
    case "pointer-gestures":
      return { x: lerp(66, 54, wave), y: lerp(10, 12, wave), clicking, tag: f < 90 ? t("Dừng 300 ms", "300 ms dwell") : t("Vuốt hai ngón ←", "Two-finger swipe ←") };
    case "permissions-onboarding":
      return { x: lerp(70, 42, wave), y: lerp(48, 46, wave), clicking, tag: t("Kéo biểu tượng 64 pt", "Drag 64 pt icon") };
    case "automation-links":
      return { x: lerp(34, 68, wave), y: lerp(40, 54, wave), clicking, tag: t("Link nookbar://", "nookbar:// link") };
    case "spacing-backup":
      return { x: lerp(36, 64, wave), y: lerp(44, 52, wave), clicking, tag: t("Áp dụng khoảng cách", "Apply spacing") };
    case "crash-safe-scanner":
      return { x: lerp(32, 70, wave), y: lerp(42, 54, wave), clicking, tag: t("Quét trong tiến trình riêng", "Isolated scan") };
    case "diagnostics-performance":
      return { x: lerp(38, 68, wave), y: lerp(52, 40, wave), clicking, tag: t("Sao chép thông tin chẩn đoán", "Copy Diagnostics") };
  }
}

export const NookBarSceneVisual: React.FC<SceneVisualProps> = ({
  sceneKind,
  locale,
  frame,
  fps,
  displayMode = "notch",
  surfaceLook = "macos",
  notchBlackout = false,
}) => {
  const f =
    ((Math.round(frame) % REMOTION_DURATION_FRAMES) +
      REMOTION_DURATION_FRAMES) %
    REMOTION_DURATION_FRAMES;
  const isVi = locale === "vi";
  const wave =
    0.5 + 0.5 * Math.sin((f / REMOTION_DURATION_FRAMES) * Math.PI * 2);
  const revealAmt = smoothStep(
    f < 95 ? progressInRange(f, 8, 36) : 1 - progressInRange(f, 125, 160),
  );
  const cursor = computeCursorTrajectory(sceneKind, f, isVi);

  const stylePhase = Math.floor((f / 30) % 6);
  const isSplitStyle =
    surfaceLook === "split" ||
    (sceneKind === "menu-bar-style" && stylePhase === 2);
  const isPillsStyle =
    surfaceLook === "pills" ||
    (sceneKind === "menu-bar-style" && stylePhase === 3);
  const isBlackoutStyle =
    displayMode === "notch" &&
    (notchBlackout || (sceneKind === "menu-bar-style" && stylePhase === 4));
  const darkBarText = isSplitStyle || isBlackoutStyle;
  const dynamicItemGap =
    sceneKind === "spacing-backup" ? Math.round(lerp(12, 3, wave)) : 7;
  const iconSpringScale = Number(
    (1 + 0.08 * Math.sin(revealAmt * Math.PI)).toFixed(3),
  );

  const showHardwareNotch = displayMode === "notch";

  return (
    <div
      data-scene={sceneKind}
      data-theme="swb-light"
      data-display-mode={displayMode}
      data-surface-look={surfaceLook}
      data-notch-blackout={String(isBlackoutStyle)}
      data-frame={f}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background:
          "radial-gradient(120% 90% at 50% 0%, #FFFFFF 0%, #EAF0F8 52%, #DCE5F2 100%)",
        color: SWB_INK,
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif',
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        userSelect: "none",
      }}
    >
      {/* Subtle 24px Dot-Grid + Soft Tahoe Glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(29, 29, 31, 0.05) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          pointerEvents: "none",
        }}
      />

      {/* Frosted Light macOS 26 Menu Bar (32px height, curved SVG Notch) */}
      <div
        style={{
          position: "relative",
          zIndex: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 32,
          padding: isSplitStyle ? "0 14px" : "0 22px",
          background: isBlackoutStyle
            ? "#09090B"
            : isSplitStyle
              ? "transparent"
              : "rgba(255, 255, 255, 0.85)",
          borderBottom: isSplitStyle
            ? "none"
            : "0.5px solid rgba(29, 29, 31, 0.08)",
          color: darkBarText ? "#F8FAFC" : SWB_INK,
        }}
      >
        {/* Left App Menus */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 11,
            fontSize: 11.5,
            fontWeight: 600,
            padding: isSplitStyle ? "3px 12px" : 0,
            borderRadius: isSplitStyle ? 999 : 0,
            backgroundColor: isSplitStyle ? "#1D1D1F" : "transparent",
            color: darkBarText ? "#FFFFFF" : SWB_INK,
          }}
        >
          <span aria-hidden="true" style={{ fontWeight: 700 }}>●</span>
          <span style={{ fontWeight: 700 }}>NookBar</span>
          <span style={{ fontWeight: 500, opacity: 0.72 }}>{isVi ? "Tệp" : "File"}</span>
          <span style={{ fontWeight: 500, opacity: 0.72 }}>{isVi ? "Sửa" : "Edit"}</span>
          <span style={{ fontWeight: 500, opacity: 0.72 }}>{isVi ? "Xem" : "View"}</span>
        </div>

        {/* Concave Curved SVG MacBook Camera Notch (or 2560pt Studio Pill) */}
        {showHardwareNotch ? (
          <div
            data-camera-housing="true"
            style={{
              position: "absolute",
              left: "50%",
              top: 0,
              transform: "translateX(-50%)",
              display: "flex",
              alignItems: "flex-start",
            }}
          >
            <svg width="12" height="12" viewBox="0 0 19 19" fill="none" style={{ marginRight: -1 }}>
              <path d="M0 0H19V19C19 8.5 10.5 0 0 0Z" fill="#000000" />
            </svg>
            <div
              style={{
                width: 148,
                height: 26,
                borderBottomLeftRadius: 13,
                borderBottomRightRadius: 13,
                backgroundColor: "#000000",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
                boxShadow: "0 8px 20px rgba(0, 0, 0, 0.22)",
              }}
            >
              <span
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  background: "radial-gradient(circle at 35% 35%, #1E3A8A 0%, #060913 75%)",
                  border: "1px solid rgba(255,255,255,0.16)",
                }}
              />
            </div>
            <svg width="12" height="12" viewBox="0 0 19 19" fill="none" style={{ marginLeft: -1 }}>
              <path d="M19 0H0V19C0 8.5 8.5 0 19 0Z" fill="#000000" />
            </svg>
          </div>
        ) : (
          <span
            style={{
              padding: "2px 10px",
              borderRadius: 999,
              backgroundColor: "rgba(0, 113, 227, 0.1)",
              color: SWB_ACCENT,
              fontSize: 9.5,
              fontWeight: 600,
            }}
          >
            {isVi ? "Màn hình ngoài · 2560 pt" : "External display · 2560 pt"}
          </span>
        )}

        {/* Right Status Items Cluster */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: dynamicItemGap,
            fontSize: 10.5,
            padding: isSplitStyle ? "3px 11px" : 0,
            borderRadius: isSplitStyle ? 999 : 0,
            backgroundColor: isSplitStyle ? "#1D1D1F" : "transparent",
            color: darkBarText ? "#FFFFFF" : SWB_INK,
          }}
        >
          {sceneKind === "notch-displays" && showHardwareNotch && (
            <span
              style={{
                padding: "1px 7px",
                borderRadius: 999,
                backgroundColor: "rgba(0, 113, 227, 0.12)",
                border: "1px solid rgba(0, 113, 227, 0.35)",
                color: darkBarText ? SWB_ACCENT_LIGHT : SWB_ACCENT,
                fontFamily: "ui-monospace, SFMono-Regular, monospace",
                fontWeight: 700,
                fontSize: 9.5,
              }}
            >
              48 pt
            </span>
          )}

          {/* Animated Hidden Strip */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              overflow: "hidden",
              maxWidth: Math.round(revealAmt * 158),
              opacity: Number(revealAmt.toFixed(2)),
              padding: revealAmt > 0.08 ? "2px 7px" : 0,
              borderRadius: 8,
              backgroundColor: darkBarText
                ? "rgba(0, 113, 227, 0.28)"
                : "rgba(0, 113, 227, 0.1)",
            }}
          >
            {["VPN", "Docker", "1P"].map((it) => (
              <span
                key={it}
                style={{
                  padding: isPillsStyle ? "1px 5px" : 0,
                  borderRadius: 999,
                  backgroundColor: isPillsStyle
                    ? darkBarText
                      ? "rgba(255, 255, 255, 0.16)"
                      : "rgba(255, 255, 255, 0.92)"
                    : "transparent",
                  color: darkBarText ? SWB_ACCENT_LIGHT : SWB_ACCENT,
                  fontWeight: 600,
                }}
              >
                {it}
              </span>
            ))}
          </div>

          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              padding: "2.5px 7px",
              borderRadius: 999,
              backgroundColor: revealAmt > 0.3 ? SWB_ACCENT : "#1D1D1F",
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: 9.5,
              transform: `scale(${iconSpringScale})`,
            }}
          >
            <NookBarStatusGlyph style="nookbar" size={11} />
            <NookBarStatusGlyph
              style="chevron"
              expanded={revealAmt > 0.5}
              size={10}
            />
          </span>

          <Wifi size={12} strokeWidth={2.2} />
          <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", fontWeight: 600 }}>
            {`09:${String(10 + Math.floor(f / 4)).padStart(2, "0")}`}
          </span>
        </div>
      </div>

      {/* Center macOS Window / Floating HUD Workspace */}
      <div
        data-stage={sceneKind}
        style={{
          position: "relative",
          zIndex: 10,
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "10px 44px 4px",
        }}
      >
        {renderBespokeStage(sceneKind, f, fps, wave, revealAmt, isVi)}
      </div>

      {/* Authentic Frosted macOS Desktop Dock at Bottom */}
      <MacDesktopDock
        statusText="NookBar · macOS 26+"
      />

      <PointerCursor
        x={cursor.x}
        y={cursor.y}
        clicking={cursor.clicking}
        label={cursor.tag}
      />
    </div>
  );
};

const WORKSPACES_VI = ["Studio", "Diện mạo & Hồ sơ", "Tự động hoá", "Hệ thống"] as const;
const WORKSPACES_EN = ["Studio", "Look & Profiles", "Automation", "System"] as const;

const StudioWorkspaceStrip: React.FC<{
  readonly activeIdx: 0 | 1 | 2 | 3;
  readonly isVi: boolean;
}> = ({ activeIdx, isVi }) => (
  <div
    style={{
      padding: "6px 16px",
      borderBottom: "0.5px solid rgba(0,0,0,0.08)",
      backgroundColor: "#F5F5F7",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      fontSize: 9.5,
    }}
  >
    <div style={{ display: "flex", gap: 4 }}>
      {(isVi ? WORKSPACES_VI : WORKSPACES_EN).map((ws, idx) => (
        <span
          key={ws}
          style={{
            padding: "3px 9px",
            borderRadius: 7,
            backgroundColor: idx === activeIdx ? "#1D1D1F" : "transparent",
            color: idx === activeIdx ? "#FFFFFF" : SWB_MUTED,
            fontWeight: 600,
          }}
        >
          {ws}
        </span>
      ))}
    </div>
    <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", color: SWB_ACCENT, fontWeight: 600 }}>
      {isVi ? "Cài đặt NookBar" : "NookBar Settings"}
    </span>
  </div>
);

function renderBespokeStage(
  sceneKind: ShowcaseSceneKind,
  f: number,
  _fps: number,
  wave: number,
  revealAmt: number,
  isVi: boolean,
): React.ReactNode {
  const t = (vi: string, en: string) => pick(isVi, vi, en);
  const lightWindow: React.CSSProperties = {
    width: "100%",
    maxWidth: 780,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.96)",
    border: "0.5px solid rgba(29, 29, 31, 0.12)",
    boxShadow: "0 24px 56px rgba(15, 23, 42, 0.12), inset 0 1px 0 #FFFFFF",
    color: SWB_INK,
    overflow: "hidden",
  };

  const darkHud: React.CSSProperties = {
    width: "100%",
    maxWidth: 740,
    padding: "16px 20px",
    borderRadius: 20,
    backgroundColor: "rgba(20, 20, 27, 0.95)",
    border: "0.5px solid rgba(255, 255, 255, 0.16)",
    boxShadow: "0 30px 70px rgba(15, 23, 42, 0.3)",
    color: "#FAFAFA",
  };

  switch (sceneKind) {
    case "zones-spanning": {
      // The in-bar countdown runs down while the zone is open and rests at 0 while it folds (r1-web-remotion-13).
      const autoRemaining = Math.ceil(5 * (1 - progressInRange(f, 36, 125)));
      const lined = f >= 90;
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Vùng trên thanh menu · Hiện, Ẩn, Luôn ẩn", "Menu bar zones · Visible, Hidden, Always Hidden")}
            badge={lined ? t("Vạch kẻ: 9 pt", "Lined: 9 pt") : t("Không vạch: 1 pt (cụm 3 pt)", "Unmarked: 1 pt (3 pt cluster)")}
          />
          <div style={{ padding: "16px 18px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr 1fr", gap: 10 }}>
              {[
                { z: t("Luôn ẩn", "Always Hidden"), items: ["Time Machine", "Backblaze"], active: false },
                { z: t("Ẩn", "Hidden"), items: ["Tailscale VPN", "Docker", "1Password"], active: revealAmt > 0.3 },
                { z: t("Hiện", "Visible"), items: ["Wi-Fi", t("Pin", "Battery"), t("Đồng hồ", "Clock")], active: true },
              ].map((col) => (
                <div
                  key={col.z}
                  style={{
                    padding: "12px 13px",
                    borderRadius: 13,
                    backgroundColor: col.active ? "rgba(0, 113, 227, 0.06)" : "#F5F5F7",
                    border: col.active
                      ? "1px solid rgba(0, 113, 227, 0.28)"
                      : "1px solid rgba(29, 29, 31, 0.07)",
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, color: SWB_ACCENT }}>{col.z}</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                    {col.items.map((it) => (
                      <span
                        key={it}
                        style={{
                          padding: "3px 8px",
                          borderRadius: 7,
                          backgroundColor: "#FFFFFF",
                          border: "0.5px solid rgba(29,29,31,0.1)",
                          fontSize: 10.5,
                          fontWeight: 600,
                        }}
                      >
                        {it}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between", fontSize: 11, color: SWB_MUTED }}>
              <span data-claims-ignore="">{t(`Tự thu gọn trên thanh: còn ${autoRemaining} s`, `In-bar auto-collapse: ${autoRemaining} s left`)}</span>
              <span style={{ color: SWB_ACCENT, fontWeight: 600 }}>{isVi ? "Vạch ngăn theo từng màn hình" : "Dividers sized to each display"}</span>
            </div>
          </div>
        </div>
      );
    }

    case "retina-zone-wells": {
      const dragX = Math.round(lerp(0, 148, wave));
      const drifted = f >= 85;
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Studio · Thanh menu", "Studio · Menu Bar")}
            badge={t("Ảnh thật của từng mục", "Real item images")}
          />
          <div style={{ padding: "8px 16px", borderBottom: "0.5px solid rgba(0,0,0,0.08)", backgroundColor: "#F5F5F7", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 10 }}>
            <div style={{ display: "flex", gap: 4 }}>
              {(isVi ? WORKSPACES_VI : WORKSPACES_EN).map((ws, idx) => (
                <span
                  key={ws}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 8,
                    backgroundColor: idx === 0 ? "#1D1D1F" : "transparent",
                    color: idx === 0 ? "#FFFFFF" : SWB_MUTED,
                    fontWeight: 600,
                  }}
                >
                  {ws}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {[t("Thanh menu", "Menu Bar"), t("Thanh phụ", "Secondary Bar"), "Widget"].map((sub, idx) => (
                <span
                  key={sub}
                  style={{
                    padding: "3px 8px",
                    borderRadius: 999,
                    backgroundColor: idx === 0 ? "rgba(0, 113, 227, 0.12)" : "#FFFFFF",
                    color: idx === 0 ? SWB_ACCENT : SWB_MUTED,
                    fontWeight: 600,
                  }}
                >
                  {sub}
                </span>
              ))}
            </div>
          </div>
          <div style={{ padding: "12px 16px" }}>
            <div
              style={{
                padding: "9px 12px",
                borderRadius: 12,
                backgroundColor: "#F5F5F7",
                border: "1px solid rgba(29, 29, 31, 0.08)",
                marginBottom: 8,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, fontSize: 10 }}>
                <span style={{ fontWeight: 700, color: SWB_INK }}>{t("Thanh trực tiếp", "Live Bar")}</span>
                <span style={{ padding: "2px 8px", borderRadius: 999, backgroundColor: "#FFFFFF", border: "0.5px solid rgba(0,0,0,0.12)", color: SWB_ACCENT, fontWeight: 600 }}>
                  {t("+ Thêm (khoảng trống · nhóm · widget)", "+ Add (spacer · group · widget)")}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 6, alignItems: "center", fontSize: 10.5 }}>
                <span style={{ padding: "3px 7px", borderRadius: 6, backgroundColor: "#FFFFFF", color: SWB_MUTED, fontSize: 9.5 }}>
                  {t("Mục mới", "New items")}
                </span>
                <span
                  style={{
                    padding: "3px 9px",
                    borderRadius: 7,
                    backgroundColor: SWB_ACCENT,
                    color: "#FFFFFF",
                    fontWeight: 600,
                    transform: `translateX(${-Math.round(dragX * 0.25)}px)`,
                  }}
                >
                  Docker
                </span>
                <span
                  style={{
                    padding: "3px 8px",
                    borderRadius: 7,
                    backgroundColor: "#E5E5EA",
                    color: SWB_INK,
                    opacity: 0.48,
                  }}
                >
                  {t("Trung tâm điều khiển (mờ 48%)", "Control Center (48% dim)")}
                </span>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <div style={{ padding: "9px 12px", borderRadius: 12, backgroundColor: "rgba(0, 113, 227, 0.06)", border: "1px solid rgba(0, 113, 227, 0.26)", fontSize: 10 }}>
                <div style={{ fontWeight: 700, color: SWB_ACCENT, marginBottom: 4 }}>{t("Ngăn Nook (Ẩn)", "Nook Pocket (Hidden)")}</div>
                <div style={{ color: SWB_MUTED }}>Tailscale · Raycast · CleanShot</div>
              </div>
              <div style={{ padding: "9px 12px", borderRadius: 12, backgroundColor: "#F5F5F7", border: "1px solid rgba(29, 29, 31, 0.08)", fontSize: 10 }}>
                <div style={{ fontWeight: 700, color: SWB_INK, marginBottom: 4 }}>{t("Kho cất (Luôn ẩn)", "Vault (Always Hidden)")}</div>
                <div style={{ color: SWB_MUTED }}>Time Machine · Bluetooth</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginTop: 8 }}>
              <span style={{ color: drifted ? SWB_ACCENT : SWB_MUTED, fontWeight: 600 }}>
                {drifted ? t("Bố cục đã lệch → Khôi phục bố cục · Giữ bố cục này", "Layout drifted → Restore Layout · Keep This Layout") : t("Đã lưu bố cục", "Layout saved")}
              </span>
              <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", color: SWB_MUTED }}>
                {t("Kéo để sắp xếp", "Drag to arrange")}
              </span>
            </div>
          </div>
        </div>
      );
    }

    case "notch-displays": {
      const onExternal = f >= 90;
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={
              onExternal
                ? isVi ? "Màn hình rộng (2560 pt) · vùng Ẩn luôn hiện khi còn chỗ" : "Wide display (2560 pt) · Hidden shown while it fits"
                : isVi ? "MacBook Pro (1512 pt) · đệm tai thỏ 48 pt tuỳ chọn" : "MacBook Pro (1512 pt) · optional 48 pt notch clearance"
            }
            badge={t(`Màn hình ${onExternal ? 2 : 1}`, `Display ${onExternal ? 2 : 1}`)}
          />
          <div style={{ padding: "18px 20px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ padding: 14, borderRadius: 13, backgroundColor: !onExternal ? "rgba(0,113,227,0.07)" : "#F5F5F7", border: !onExternal ? "1px solid rgba(0,113,227,0.3)" : "1px solid transparent" }}>
              <div style={{ fontSize: 11, fontWeight: 700 }}>MacBook Pro · 1512 pt</div>
              <div style={{ marginTop: 8, padding: "6px 10px", borderRadius: 8, backgroundColor: "#FFFFFF", border: "1px dashed #0071E3", fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 10.5, fontWeight: 700, color: SWB_ACCENT }}>
                ◄ {isVi ? "Đệm tai thỏ 48 pt" : "48 pt notch clearance"} ►
              </div>
              <div style={{ marginTop: 6, fontSize: 10.5, color: SWB_MUTED }}>{isVi ? "Khi bật Giữ các mục bên phải tai thỏ" : "With Keep items right of the notch on"}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 13, backgroundColor: onExternal ? "rgba(0,113,227,0.07)" : "#F5F5F7", border: onExternal ? "1px solid rgba(0,113,227,0.3)" : "1px solid transparent" }}>
              <div style={{ fontSize: 11, fontWeight: 700 }}>{t("Màn hình ngoài · 2560 pt", "External display · 2560 pt")}</div>
              <div style={{ marginTop: 8, padding: "6px 10px", borderRadius: 8, backgroundColor: "#1D1D1F", color: "#FFFFFF", fontSize: 10.5, fontWeight: 600 }}>
                {isVi ? "Vùng Hiện và Ẩn cùng hiện" : "Visible and Hidden shown"}
              </div>
              <div style={{ marginTop: 6, fontSize: 10.5, color: SWB_MUTED }}>{t("Nhớ riêng từng màn hình", "Remembered per display")}</div>
            </div>
          </div>
        </div>
      );
    }

    case "secondary-bar": {
      const enterProgress = progressInRange(f, 0, 18);
      const exitProgress = progressInRange(f, 152, 174);
      const slideY = Math.round(
        lerp(-12, 0, enterProgress) - lerp(0, 10, exitProgress),
      );
      const panelOpacity = Number((1 - exitProgress * 0.35).toFixed(2));
      const activeIdx = Math.floor((f / 28) % 5);
      return (
        <div
          style={{
            ...darkHud,
            borderRadius: 16,
            opacity: panelOpacity,
            transform: `translateY(${slideY}px)`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 12 }}>
            <strong style={{ color: "#FFFFFF" }}>
              {t("Thanh phụ · đổi cỡ 0.18 s", "Secondary bar · 0.18 s resize")}
            </strong>
            <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", color: SWB_ACCENT_LIGHT }}>
              {t("Tự đóng 350 ms sau khi rời chuột", "350 ms hover auto-dismiss")}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {["Tailscale", "Docker", "Raycast", "Audio"].map((item, idx) => (
              <div
                key={item}
                style={{
                  flex: 1,
                  padding: "10px 12px",
                  borderRadius: 10,
                  textAlign: "center",
                  fontSize: 11.5,
                  fontWeight: 600,
                  backgroundColor:
                    idx === activeIdx ? SWB_ACCENT : "rgba(255, 255, 255, 0.08)",
                  border:
                    idx === activeIdx
                      ? "1px solid #7CC0FF"
                      : "1px solid rgba(255, 255, 255, 0.12)",
                }}
              >
                {item} {idx === activeIdx ? "▾" : ""}
              </div>
            ))}
            <span style={{ width: 1, height: 22, backgroundColor: "rgba(255, 255, 255, 0.24)" }} />
            <div
              style={{
                flex: 1,
                padding: "10px 12px",
                borderRadius: 10,
                textAlign: "center",
                fontSize: 11.5,
                fontWeight: 600,
                backgroundColor: activeIdx === 4 ? SWB_ACCENT : "rgba(255, 255, 255, 0.12)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
              }}
            >
              {t("Nhóm Dev (2)", "Dev Group (2)")}
            </div>
          </div>
          <div style={{ marginTop: 10, fontSize: 10.5, color: "#A1A1AA" }}>
            {f < 115
              ? t("Bấm vào mục thay bạn · vạch ngăn nhóm 1 pt", "Clicks the item for you · 1 pt group separator")
              : t("Chuột rời thanh và menu → đóng lên trên trong 0.15 s", "Pointer left the bar and its menu → 0.15 s upward dismiss")}
          </div>
        </div>
      );
    }

    case "quick-search": {
      const fullQuery = isVi ? "dieu huong" : "wi-fi";
      const navMode = f >= 120;
      const typedChars = Math.max(1, Math.min(fullQuery.length, Math.floor(f / 9)));
      const typed = navMode ? "" : fullQuery.slice(0, typedChars);
      const selectedRow = Math.floor((f / 30) % 2);
      const popScale = Number(lerp(0.97, 1, progressInRange(f, 0, 14)).toFixed(3));
      const rows = [
        { label: t("Điều hướng Wi-Fi & VPN", "Wi-Fi & VPN Controls"), app: "Control Center", zone: t("Ẩn", "Hidden"), key: "⌃⌥W" },
        { label: "Docker Desktop", app: "Docker", zone: t("Luôn ẩn", "Always Hidden"), key: "⌃⌥D" },
      ];
      const inspected = rows[selectedRow]!;
      return (
        <div
          style={{
            ...darkHud,
            borderRadius: 16,
            transform: `scale(${popScale})`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 10,
              marginBottom: 10,
              borderBottom: "0.5px solid rgba(255, 255, 255, 0.14)",
              fontSize: 13,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: SWB_ACCENT_LIGHT, fontWeight: 700 }}>
              <Search size={14} />
              <span>⌘⇧Space · {navMode ? t("← / → chế độ duyệt", "← / → navigate mode") : `${typed}▏`}</span>
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10.5, color: "#A1A1AA" }}>
              <span>{t("680 pt · hai ngăn", "680 pt · two panes")}</span>
              <span style={{ padding: "1px 6px", borderRadius: 5, border: "1px solid rgba(255,255,255,0.18)", fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 9.5 }}>
                esc
              </span>
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.28fr 1px 1fr", gap: 12, alignItems: "stretch" }}>
            <div>
              {rows.map((row, idx) => (
                <div
                  key={row.label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 12px",
                    marginBottom: 5,
                    borderRadius: 10,
                    fontSize: 11,
                    backgroundColor:
                      idx === selectedRow ? SWB_ACCENT : "rgba(255, 255, 255, 0.05)",
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{row.label}</span>
                  <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 10, color: idx === selectedRow ? "#FFFFFF" : SWB_ACCENT_LIGHT }}>
                    {row.zone} · {row.key}
                  </span>
                </div>
              ))}
            </div>
            <div style={{ backgroundColor: "rgba(255, 255, 255, 0.14)" }} />
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "8px 10px", borderRadius: 12, backgroundColor: "rgba(255, 255, 255, 0.05)" }}>
              <div>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: "#FFFFFF" }}>{inspected.label}</div>
                <div style={{ fontSize: 10, color: "#A1A1AA", marginTop: 2 }}>
                  {t(`Vùng: ${inspected.zone} · Phím tắt: ${inspected.key}`, `Zone: ${inspected.zone} · Shortcut: ${inspected.key}`)}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                <span style={{ padding: "4px 9px", borderRadius: 7, backgroundColor: SWB_ACCENT, color: "#FFFFFF", fontSize: 10, fontWeight: 700 }}>
                  {t("Mở menu", "Open Menu")}
                </span>
                <span style={{ padding: "4px 9px", borderRadius: 7, backgroundColor: "rgba(255, 255, 255, 0.1)", color: "#E4E4E7", fontSize: 10, fontWeight: 600 }}>
                  {t("Chuột phải", "Right-Click")}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginTop: 8, paddingTop: 6, borderTop: "0.5px solid rgba(255,255,255,0.1)", display: "flex", justifyContent: "space-between", fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 9.5, color: "#A1A1AA" }}>
            <span>{t("↩ Mở   ⌥↩ Chuột phải   ↑↓ Chọn", "↩ Open   ⌥↩ Right-click   ↑↓ Select")}</span>
            <span>{t("Không ghi lại phím gõ", "No keystrokes logged")}</span>
          </div>
        </div>
      );
    }

    case "global-shortcuts": {
      const activeBind = Math.floor((f / 45) % 3);
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Tự động hoá › Phím tắt", "Automation › Shortcuts")}
            badge={t("Ngân sách p95 ≤ 40 ms", "p95 budget ≤ 40 ms")}
          />
          <StudioWorkspaceStrip activeIdx={2} isVi={isVi} />
          <div style={{ padding: "12px 18px" }}>
            {[
              { target: t("Mục Docker Desktop", "Docker Desktop item"), chord: "⌃ ⌥ ⌘ D", status: t("Đang bật", "Active") },
              { target: t("Hồ sơ Coding", "Coding profile"), chord: "⌃ ⌥ ⌘ 2", status: t("Đang bật", "Active") },
              { target: t("Tìm nhanh", "Quick Search"), chord: "⌘ ⇧ Space", status: f > 120 ? t("Đã lưu", "Saved") : t("Đang ghi…", "Recording…") },
            ].map((row, idx) => (
              <div
                key={row.target}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "6px 12px",
                  marginBottom: 5,
                  borderRadius: 10,
                  fontSize: 11,
                  backgroundColor:
                    idx === activeBind ? "rgba(0, 113, 227, 0.08)" : "#F5F5F7",
                }}
              >
                <span style={{ fontWeight: 600 }}>{row.target}</span>
                <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", fontWeight: 700, color: SWB_ACCENT }}>
                  {row.chord} · {row.status}
                </span>
              </div>
            ))}
            <div style={{ fontSize: 10, color: SWB_MUTED, marginTop: 4 }}>
              {t("Không cần quyền Theo dõi đầu vào", "No Input Monitoring permission needed")}
            </div>
          </div>
        </div>
      );
    }

    case "menu-bar-style": {
      const presets = [
        { name: t("Giao diện macOS", "macOS Look"), mode: t("Như Apple vẽ", "As Apple draws it"), sw: "#94A3B8" },
        { name: t("Xanh Cobalt Studio", "Studio Cobalt"), mode: t("Cả thanh", "Full bar"), sw: "#0071E3" },
        { name: t("Đen đá tách đôi", "Obsidian Split"), mode: t("Tách đôi thanh", "Split Bar"), sw: "#1D1D1F" },
        { name: t("Viên nang mờ", "Frosted Pills"), mode: t("Nền sau từng mục", "Pills behind items"), sw: "#93C5FD" },
        { name: t("Ẩn tai thỏ", "Notch Stealth"), mode: t("Phủ đen tai thỏ", "Black Out Notch"), sw: "#09090B" },
        { name: t("Hoàng hôn ấm", "Warm Sunset"), mode: t("Dải chuyển màu", "Gradient"), sw: "#C75C24" },
      ];
      const activePreset = presets[Math.floor((f / 30) % presets.length)]!;
      const insetPt = Math.round(lerp(2, 12, wave));
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Diện mạo & Hồ sơ · 6 kiểu dáng", "Look & Profiles · 6 looks")}
            badge={t(`Lề ${insetPt} pt`, `Inset ${insetPt} pt`)}
            live
          />
          <StudioWorkspaceStrip activeIdx={1} isVi={isVi} />
          <div style={{ padding: "12px 16px", display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 7 }}>
            {presets.map((p) => {
              const selected = p.name === activePreset.name;
              return (
                <div
                  key={p.name}
                  style={{
                    padding: "8px 7px",
                    borderRadius: 11,
                    backgroundColor: selected ? "rgba(0, 113, 227, 0.08)" : "#F5F5F7",
                    border: selected ? "1.5px solid #0071E3" : "1px solid rgba(29,29,31,0.08)",
                  }}
                >
                  <div style={{ height: 15, borderRadius: 5, backgroundColor: p.sw, marginBottom: 6 }} />
                  <div style={{ fontSize: 9.5, fontWeight: 700, lineHeight: 1.2 }}>{p.name}</div>
                  <div style={{ fontSize: 8.5, color: SWB_MUTED, marginTop: 2 }}>{p.mode}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case "spacers-groups-widgets": {
      const spacerWidth = Math.round(lerp(8, 80, wave));
      const groupOpen = f >= 50 && f <= 145;
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Studio › Widget · khoảng trống 8–80 pt và nhóm", "Studio › Widgets · 8–80 pt spacers & groups")}
            badge={t(`Khoảng trống: ${spacerWidth} pt (${f < 60 ? "Trống" : f < 120 ? "Vạch dọc" : "Chấm tròn"})`, `Spacer: ${spacerWidth} pt (${f < 60 ? "Blank" : f < 120 ? "Line" : "Dot"})`)}
            live
          />
          <StudioWorkspaceStrip activeIdx={0} isVi={isVi} />
          <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "7px 12px", borderRadius: 10, backgroundColor: "#1D1D1F", color: "#FFFFFF", fontSize: 11, fontWeight: 600 }}>
              <Layers size={13} />
              <span>{t("Công cụ Dev (3)", "Dev Tools (3)")} {groupOpen ? "▾ Git · Docker · Redis" : "▸"}</span>
            </div>
            <div style={{ width: Math.round(spacerWidth * 0.7), height: 5, backgroundColor: SWB_ACCENT, borderRadius: 999 }} />
            <div style={{ padding: "7px 12px", borderRadius: 10, backgroundColor: "rgba(0, 113, 227, 0.1)", color: SWB_ACCENT, fontSize: 11, fontWeight: 700 }}>
              {t("⚡ Widget", "⚡ Widget")}
            </div>
          </div>
        </div>
      );
    }

    case "profiles-focus": {
      const profiles = [t("Hằng ngày", "Everyday"), "Coding 🔒", t("Chế độ tập trung", "Focus Mode"), t("Dọn gọn", "Clean Setup")];
      const activeProf = profiles[Math.floor((f / 45) % profiles.length)]!;
      const dragMoves = Math.max(1, 3 - (Math.floor(f / 30) % 3));
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Diện mạo & Hồ sơ · Hồ sơ", "Look & Profiles · Profiles")}
            badge={t(`Số lần kéo: ${dragMoves}`, `Drags: ${dragMoves}`)}
          />
          <StudioWorkspaceStrip activeIdx={1} isVi={isVi} />
          <div style={{ padding: "14px 18px", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
            {profiles.map((p) => (
              <div
                key={p}
                style={{
                  padding: "12px 10px",
                  borderRadius: 12,
                  textAlign: "center",
                  fontSize: 11,
                  fontWeight: 700,
                  backgroundColor: p === activeProf ? "#1D1D1F" : "#F5F5F7",
                  color: p === activeProf ? "#FFFFFF" : SWB_MUTED,
                }}
              >
                {p}
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "smart-rules": {
      const triggers = [
        t("Vào Wi-Fi → hiện Tailscale", "Wi-Fi joined → show Tailscale"),
        t("Đang dùng pin → hiện Pin", "On battery → show Battery"),
        t("Biểu tượng đổi → hiện mục đó", "Icon changed → show that item"),
        t("Lệnh shell đã duyệt chạy được → hiện mục", "Approved shell check passes → show item"),
      ];
      const activeRule = triggers[Math.floor((f / 45) % triggers.length)]!;
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Tự động hoá › Quy tắc", "Automation › Rules")}
            badge={t("Hiện tạm thời", "Temporary reveal")}
          />
          <StudioWorkspaceStrip activeIdx={2} isVi={isVi} />
          <div style={{ padding: "14px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 12, backgroundColor: "rgba(0, 113, 227, 0.08)", border: "1px solid rgba(0, 113, 227, 0.28)", fontSize: 11.5, fontWeight: 700, color: SWB_ACCENT }}>
              <span>▶ {activeRule}</span>
              <KeyRound size={14} />
            </div>
            <div style={{ marginTop: 8, fontSize: 10.5, color: SWB_MUTED }}>
              {f >= 95
                ? t("✓ Lệnh đã duyệt: chữ ký khớp khoá trong Keychain", "✓ Approved command: signature matches the keychain key")
                : t("Hiện đúng lệnh sẽ chạy trước khi bạn duyệt…", "Showing the exact command before you approve…")}
            </div>
          </div>
        </div>
      );
    }

    case "pointer-gestures": {
      const dwellProgress = Math.min(1, wave * 1.13);
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Hiện bằng con trỏ · dừng 300 ms, vuốt trackpad", "Pointer reveal · 300 ms dwell, trackpad swipe")}
            badge={t("Dừng 300 ms", "300 ms dwell")}
          />
          <div style={{ padding: "16px 18px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, fontSize: 11 }}>
            <div style={{ padding: 12, borderRadius: 12, backgroundColor: "rgba(0, 113, 227, 0.08)", fontWeight: 600 }}>
              {t("Dừng chuột 300 ms · vuốt hai ngón ←", "300 ms dwell · two-finger swipe ←")}
              <div style={{ marginTop: 8, height: 4, borderRadius: 2, backgroundColor: "rgba(0, 113, 227, 0.18)" }}>
                <div style={{ width: `${Math.round(dwellProgress * 100)}%`, height: 4, borderRadius: 2, backgroundColor: SWB_ACCENT }} />
              </div>
            </div>
            <div style={{ padding: 12, borderRadius: 12, backgroundColor: "#F5F5F7", color: SWB_MUTED }}>
              {t("Tấm chắn nhấn phủ dải trống · nhận biết ⌘-kéo", "Press shields over the empty stretch · ⌘-drag aware")}
            </div>
          </div>
        </div>
      );
    }

    case "permissions-onboarding": {
      const iconDragX = Math.round(lerp(0, -100, wave));
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Cài đặt hệ thống + bảng hướng dẫn 380 pt", "System Settings + 380 pt helper panel")}
            badge={t("Chỉ hỏi khi bạn bấm Cho phép…", "Asks only when you click Allow…")}
          />
          <StudioWorkspaceStrip activeIdx={3} isVi={isVi} />
          <div style={{ padding: "14px 18px", display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 12, fontSize: 11 }}>
            <div style={{ padding: 12, borderRadius: 12, backgroundColor: "#F5F5F7" }}>
              <strong>{t("Quyền riêng tư & Bảo mật › Trợ năng", "Privacy & Security › Accessibility")}</strong>
              <div style={{ marginTop: 6, color: SWB_ACCENT, fontWeight: 600 }}>
                {f >= 95 ? t("✓ Đã cấp cho NookBar", "✓ NookBar granted") : t("Thả biểu tượng NookBar vào đây…", "Drop the NookBar icon here…")}
              </div>
            </div>
            <div style={{ padding: 12, borderRadius: 12, backgroundColor: "rgba(0, 113, 227, 0.08)", border: "1px dashed #0071E3", display: "flex", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "5px 10px",
                  borderRadius: 10,
                  backgroundColor: SWB_ACCENT,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  transform: `translateX(${iconDragX}px)`,
                }}
              >
                <NookBarStatusGlyph style="nookbar" size={13} />
                <span>64 pt</span>
              </span>
              <span style={{ color: SWB_MUTED, fontSize: 10 }}>{t("Kéo vào danh sách", "Drag into the list")}</span>
            </div>
          </div>
        </div>
      );
    }

    case "automation-links": {
      const cmds = [
        'open "nookbar://toggle"',
        'open "nookbar://profile?name=Coding"',
        'tell app "NookBar" to click item "Wi-Fi" with secondary',
      ];
      const activeCmd = cmds[Math.floor((f / 60) % cmds.length)]!;
      const queued = Math.max(0, 4 - Math.floor((f % 60) / 15));
      return (
        <div style={darkHud}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 10 }}>
            <strong style={{ color: "#FFFFFF" }}>
              {t("Link, AppleScript và Phím tắt (Shortcuts)", "Links, AppleScript and Shortcuts")}
            </strong>
            <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", color: SWB_ACCENT_LIGHT }}>
              {t(`Chờ NookBar sẵn sàng: ${queued}`, `Held until NookBar is ready: ${queued}`)}
            </span>
          </div>
          <div style={{ padding: "10px 14px", borderRadius: 11, backgroundColor: "#09090B", border: "1px solid rgba(255,255,255,0.1)", fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 11, color: SWB_ACCENT_LIGHT }}>
            $ {activeCmd}
          </div>
        </div>
      );
    }

    case "spacing-backup": {
      const spacing = Math.round(lerp(16, 4, wave));
      const padding = Math.round(lerp(12, 4, wave));
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Hệ thống › Sao lưu · khoảng cách 2–16 pt", "System › Backup · 2–16 pt spacing")}
            badge={t(`Khoảng cách ${spacing} pt · đệm ${padding} pt`, `Spacing ${spacing} pt · padding ${padding} pt`)}
            live
          />
          <StudioWorkspaceStrip activeIdx={3} isVi={isVi} />
          <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11 }}>
            <span style={{ padding: "6px 12px", borderRadius: 999, backgroundColor: "#1D1D1F", color: "#FFFFFF", fontWeight: 600 }}>
              {t("Áp dụng · Khôi phục khoảng cách của Apple", "Apply · Restore Apple's Spacing")}
            </span>
            <span style={{ color: SWB_ACCENT, fontWeight: 700 }}>
              {t("✓ Bản sao lưu không mang phê duyệt", "✓ Backups never carry approvals")}
            </span>
          </div>
        </div>
      );
    }

    case "crash-safe-scanner": {
      return (
        <div style={darkHud}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 10 }}>
            <strong style={{ color: "#FFFFFF" }}>
              {t("NookBarScanner XPC · 4 ứng dụng cùng lúc · tối đa 1 s", "NookBarScanner XPC · 4 apps at once · 1 s cap")}
            </strong>
            <span style={{ fontFamily: "ui-monospace, SFMono-Regular, monospace", color: SWB_ACCENT_LIGHT }}>
              session.lock
            </span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, fontSize: 10.5, fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
            <div style={{ padding: 8, borderRadius: 10, backgroundColor: "rgba(0, 113, 227, 0.28)", textAlign: "center" }}>{t("Ứng dụng 1 ✓", "App 1 ✓")}</div>
            <div style={{ padding: 8, borderRadius: 10, backgroundColor: "rgba(0, 113, 227, 0.28)", textAlign: "center" }}>{t("Ứng dụng 2 ✓", "App 2 ✓")}</div>
            <div style={{ padding: 8, borderRadius: 10, backgroundColor: "rgba(255, 255, 255, 0.08)", color: "#FCA5A5", textAlign: "center" }}>{t("Treo · 100 ms ✕", "Hung · 100 ms ✕")}</div>
            <div style={{ padding: 8, borderRadius: 10, backgroundColor: "rgba(0, 113, 227, 0.28)", textAlign: "center" }}>{t("Mục kẹt đã về vùng Ẩn ✓", "Stranded item tucked ✓")}</div>
          </div>
        </div>
      );
    }

    case "diagnostics-performance": {
      return (
        <div style={lightWindow}>
          <MacWindowHeader
            title={t("Hệ thống › Chẩn đoán", "System › Diagnostics")}
            badge={t("Ngân sách: ≤ 0.3% CPU · khởi động ấm ≤ 500 ms", "Budgets: ≤ 0.3% CPU · warm launch ≤ 500 ms")}
          />
          <StudioWorkspaceStrip activeIdx={3} isVi={isVi} />
          <div style={{ padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, fontWeight: 700, color: SWB_ACCENT }}>
              <Activity size={14} /> {t("≤ 1 lần đánh thức/s · không kết nối mạng", "≤ 1 wakeup/s · no network connections")}
            </span>
            <span style={{ padding: "6px 11px", borderRadius: 9, backgroundColor: "#111114", fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 10, color: "#F4F4F5" }}>
              ssid=&lt;redacted&gt; · net=0
            </span>
          </div>
        </div>
      );
    }
  }
}

const HERO_REEL_SCENES: readonly ShowcaseSceneKind[] = [
  "notch-displays",
  "secondary-bar",
  "quick-search",
  "menu-bar-style",
];

const HERO_CHAPTER_LABELS_VI = [
  "1/4 · Tai thỏ & màn hình",
  "2/4 · Thanh phụ",
  "3/4 · Tìm nhanh hai ngăn",
  "4/4 · Sáu kiểu thanh menu",
] as const;

const HERO_CHAPTER_LABELS_EN = [
  "1/4 · Notch & displays",
  "2/4 · Secondary bar",
  "3/4 · Two-pane Quick Search",
  "4/4 · Six menu bar looks",
] as const;

/** Frames of one hero chapter: the reel plays each of its four scenes from start to end. */
export const REMOTION_HERO_CHAPTER_FRAMES =
  REMOTION_HERO_DURATION_FRAMES / HERO_REEL_SCENES.length;

/** The scene frame a hero frame shows: each chapter runs its whole scene, first frame to last. */
export function heroSceneFrame(heroFrame: number): number {
  const inChapter = heroFrame % REMOTION_HERO_CHAPTER_FRAMES;
  return Math.round(
    (inChapter / (REMOTION_HERO_CHAPTER_FRAMES - 1)) * (REMOTION_DURATION_FRAMES - 1),
  );
}

export const NookBarHeroVisual: React.FC<HeroVisualProps> = ({
  locale,
  frame,
  fps,
  displayMode = "notch",
  surfaceLook = "macos",
  notchBlackout = false,
}) => {
  const f =
    ((Math.round(frame) % REMOTION_HERO_DURATION_FRAMES) +
      REMOTION_HERO_DURATION_FRAMES) %
    REMOTION_HERO_DURATION_FRAMES;
  const chapterIndex =
    Math.floor(f / REMOTION_HERO_CHAPTER_FRAMES) % HERO_REEL_SCENES.length;
  const activeScene = HERO_REEL_SCENES[chapterIndex]!;
  const localFrame = heroSceneFrame(f);
  const chapterLabels =
    locale === "vi" ? HERO_CHAPTER_LABELS_VI : HERO_CHAPTER_LABELS_EN;

  return (
    <div
      data-hero-chapter={chapterIndex}
      style={{ position: "relative", width: "100%", height: "100%" }}
    >
      <NookBarSceneVisual
        sceneKind={activeScene}
        locale={locale}
        frame={localFrame}
        fps={fps}
        displayMode={displayMode}
        surfaceLook={surfaceLook}
        notchBlackout={notchBlackout}
      />
      <div
        style={{
          position: "absolute",
          left: 18,
          bottom: 14,
          zIndex: 25,
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 11px",
          borderRadius: 999,
          backgroundColor: "rgba(29, 29, 31, 0.9)",
          fontSize: 10,
          fontWeight: 600,
          color: "#FFFFFF",
          boxShadow: "0 8px 20px rgba(15, 23, 42, 0.16)",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: "#3898FF",
          }}
        />
        <span>{chapterLabels[chapterIndex]}</span>
      </div>
    </div>
  );
};
