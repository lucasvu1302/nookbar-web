import React from "react";
import {
  Activity,
  Check,
  Command,
  Cpu,
  GripHorizontal,
  KeyRound,
  Layers,
  Lock,
  Moon,
  MousePointerClick,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Wifi,
  Zap,
} from "lucide-react";
import { NookBarStatusGlyph } from "./NookBarBrandMark";
import type { FeatureSlug, Locale } from "../data/schema";

export interface FeatureVisualPreviewProps {
  readonly slug: FeatureSlug;
  readonly locale?: Locale;
  readonly compact?: boolean;
}

const MiniMenuBar: React.FC<{
  readonly rightLabel: string;
  readonly fileLabel: string;
  readonly showNotch?: boolean;
  readonly darkBar?: boolean;
}> = ({ rightLabel, fileLabel, showNotch = true, darkBar = false }) => (
  <div
    className={`relative flex h-6 items-center justify-between px-2.5 text-[9.5px] backdrop-blur-md ${
      darkBar
        ? "border-b border-white/10 bg-[#09090B]/92 text-white"
        : "border-b border-white/60 bg-white/55 text-[#1d1d1f]"
    }`}
  >
    <div className="flex items-center gap-2 font-semibold">
      <span aria-hidden="true">●</span>
      <span>NookBar</span>
      <span className={darkBar ? "font-normal text-white/60" : "font-normal text-[#515154]"}>
        {fileLabel}
      </span>
    </div>

    {showNotch && (
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 flex -translate-x-1/2 items-start"
      >
        <svg width="8" height="8" viewBox="0 0 19 19" fill="none" className="-mr-px">
          <path d="M0 0H19V19C19 8.5 10.5 0 0 0Z" fill="#000000" />
        </svg>
        <span className="flex h-4 w-16 items-center justify-center rounded-b-lg bg-black">
          <span className="h-1.5 w-1.5 rounded-full border border-white/20 bg-blue-950" />
        </span>
        <svg width="8" height="8" viewBox="0 0 19 19" fill="none" className="-ml-px">
          <path d="M19 0H0V19C0 8.5 8.5 0 19 0Z" fill="#000000" />
        </svg>
      </div>
    )}

    <div className="flex items-center gap-1.5 text-[9px] font-medium opacity-90">
      <NookBarStatusGlyph style="nookbar" size={10} className="text-(--swb-text-accent)" />
      <Wifi size={10} strokeWidth={2.2} />
      <span className="font-mono">{rightLabel}</span>
    </div>
  </div>
);

const WindowDots: React.FC<{ readonly title: string; readonly tag?: string }> = ({
  title,
  tag,
}) => (
  <div className="flex items-center justify-between border-b border-black/[0.07] bg-[#f8f9fb]/95 px-2.5 py-1.5 text-[8.5px]">
    <div className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full bg-[#FF5F57]" />
      <span className="h-2 w-2 rounded-full bg-[#FEBC2E]" />
      <span className="h-2 w-2 rounded-full bg-[#28C840]" />
      <span className="ml-1 font-semibold text-[#1d1d1f]">{title}</span>
    </div>
    {tag && <span className="font-mono font-semibold text-(--swb-text-accent)">{tag}</span>}
  </div>
);

/**
 * The 16 small mock-UI previews on the feature cards. They only illustrate the card's title, so assistive tech skips
 * them (r1-web-islands-8); their text follows the page language with the app's own Vietnamese names, and they show no
 * number the truth list does not hold (R1, R5).
 */
export const FeatureVisualPreview: React.FC<FeatureVisualPreviewProps> = ({
  slug,
  locale = "vi",
  compact = false,
}) => {
  const isVi = locale === "vi";
  const t = (vi: string, en: string) => (isVi ? vi : en);
  const file = t("Tệp", "File");
  const heightClass = compact ? "h-36" : "h-44";

  return (
    <div
      aria-hidden="true"
      data-visual-preview={slug}
      data-bento-bezel="macbook"
      className={`swb-bezel-glint relative w-full overflow-hidden rounded-2xl bg-[#09090B] px-1.5 pt-1.5 select-none shadow-[0_14px_34px_-14px_rgba(15,23,42,0.28)] ${heightClass}`}
    >
      <div className="swb-macos-stage relative flex h-full w-full flex-col overflow-hidden rounded-t-[11px] border-0">
        {/* Ambient Subtle Blue Daylight Glow */}
        <div
          aria-hidden="true"
          className="swb-anim-pulse pointer-events-none absolute inset-x-10 -top-6 h-20 rounded-full bg-[#0071E3]/12 blur-2xl"
        />

        {slug === "zones-spanning" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="‹ 09:41" />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 shadow-lg">
              <WindowDots title={t("Ba vùng", "Three zones")} />
              <div className="grid grid-cols-3 gap-1.5 p-2 text-[8.5px]">
                <div className="rounded-lg bg-[#f5f5f7] p-1.5">
                  <div className="font-semibold text-(--swb-text-muted)">{t("Luôn ẩn", "Always Hidden")}</div>
                  <div className="mt-1 flex gap-1">
                    <span className="rounded bg-zinc-200 px-1 py-0.5 font-mono text-[7.5px] text-[#515154]">TM</span>
                    <span className="rounded bg-zinc-200 px-1 py-0.5 font-mono text-[7.5px] text-[#515154]">B2</span>
                  </div>
                </div>
                <div className="rounded-lg border border-[#0071E3]/35 bg-[#0071E3]/[0.08] p-1.5">
                  <div className="font-semibold text-(--swb-text-accent)">{t("Ẩn · 5 s", "Hidden · 5 s")}</div>
                  <div className="mt-1 flex gap-1">
                    <span className="rounded bg-[#0071E3] px-1 py-0.5 font-mono text-[7.5px] font-bold text-white">VPN</span>
                    <span className="rounded bg-[#1d1d1f] px-1 py-0.5 font-mono text-[7.5px] font-bold text-white">DK</span>
                  </div>
                </div>
                <div className="rounded-lg bg-[#f5f5f7] p-1.5">
                  <div className="font-semibold text-[#1d1d1f]">{t("Hiện", "Visible")}</div>
                  <div className="mt-1 flex items-center gap-1 font-semibold text-[#1d1d1f]">
                    <span className="rounded bg-[#1d1d1f] px-1 py-0.5 text-[7.5px] text-[#3898FF]">‹</span>
                    <span>Wi-Fi</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {slug === "retina-zone-wells" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="⌘," />
            <div className="m-auto w-[92%] overflow-hidden rounded-xl border border-black/10 bg-white/95 shadow-lg">
              <WindowDots title={t("Cài đặt NookBar", "NookBar Settings")} tag="46 pt" />
              <div className="flex items-center gap-1 border-b border-black/[0.06] bg-[#f5f5f7] px-2 py-1 text-[7.5px] font-semibold">
                <span className="rounded bg-[#1d1d1f] px-1.5 py-0.5 text-white">Studio</span>
                <span className="px-1 text-[#515154]">{t("Diện mạo & Hồ sơ", "Look & Profiles")}</span>
                <span className="px-1 text-[#515154]">{t("Tự động hoá", "Automation")}</span>
                <span className="px-1 text-[#515154]">{t("Hệ thống", "System")}</span>
              </div>
              <div className="space-y-1 p-1.5 text-[7.5px]">
                <div className="flex items-center justify-between rounded-lg border border-black/[0.08] bg-[#f5f5f7] px-2 py-1">
                  <span className="font-bold text-[#1d1d1f]">{t("Thanh trực tiếp", "Live Bar")}</span>
                  <div className="flex items-center gap-1">
                    <span className="rounded border border-black/10 bg-white px-1 py-0.5 text-(--swb-text-accent)">{t("+ Thêm", "+ Add")}</span>
                    <span className="swb-anim-float rounded bg-[#0071E3] px-1.5 py-0.5 font-semibold text-white">
                      Docker
                    </span>
                    <span className="rounded bg-zinc-300/80 px-1 py-0.5 text-[#1d1d1f] opacity-48">
                      {t("Mờ 48%", "48% dim")}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <div className="rounded-lg border border-[#0071E3]/25 bg-[#0071E3]/[0.06] px-1.5 py-1">
                    <div className="font-bold text-(--swb-text-accent)">{t("Ngăn Nook", "Nook Pocket")}</div>
                    <div className="truncate text-[#515154]">Tailscale · 1P</div>
                  </div>
                  <div className="rounded-lg border border-black/[0.07] bg-[#f5f5f7] px-1.5 py-1">
                    <div className="font-bold text-[#1d1d1f]">{t("Kho cất", "Vault")}</div>
                    <div className="truncate text-[#515154]">TM · Backblaze</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {slug === "notch-displays" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="1512 pt" />
            <div className="m-auto flex w-[90%] flex-col gap-2">
              <div className="flex items-center justify-between rounded-xl border border-black/10 bg-white/92 px-3 py-2 text-[9px] shadow-md">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#09090B] px-2 py-1 font-semibold text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3898FF]" />
                  {t("Tai thỏ", "Notch")}
                </span>
                <span className="rounded-lg border border-dashed border-[#0071E3] bg-[#0071E3]/10 px-2.5 py-1 font-mono font-bold text-(--swb-text-accent)">
                  {t("◄ đệm 48 pt (tuỳ chọn) ►", "◄ 48 pt clearance (optional) ►")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1d1d1f] px-2 py-0.5 text-white">
                  <NookBarStatusGlyph style="nookbar" size={10} />
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-white/80 px-2.5 py-1 text-[8px] text-[#515154]">
                <span>{t("Màn hình rộng 2560 pt · Ẩn vẫn hiện", "2560 pt wide display · Hidden shown")}</span>
                <span className="font-mono font-semibold text-(--swb-text-accent)">{t("Nhớ theo màn hình", "Per display")}</span>
              </div>
            </div>
          </>
        )}

        {slug === "secondary-bar" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Chật", "Crowded")} />
            <div className="swb-anim-float mx-auto mt-2.5 w-[90%] rounded-[16px] border border-black/12 bg-white/92 p-2.5 text-[#1d1d1f] shadow-[0_18px_38px_rgba(15,23,42,0.18)] backdrop-blur-xl">
              <div className="mb-2 flex items-center justify-between text-[8px] text-[#515154]">
                <span className="font-semibold text-(--swb-text-accent)">{t("Nook Shelf · bo góc 16 pt", "Nook Shelf · 16 pt corners")}</span>
                <span className="font-mono">{t("đóng sau 350 ms", "350 ms dismiss")}</span>
              </div>
              <div className="flex items-center justify-between gap-1.5">
                {["VPN", "DKR", "RAY", "1PW"].map((n, i) => (
                  <div
                    key={n}
                    className={`flex flex-1 flex-col items-center rounded-lg py-1.5 text-[8px] font-bold ${
                      i === 0
                        ? "bg-[#0071E3] text-white shadow-xs"
                        : "bg-black/[0.05] text-[#1d1d1f]"
                    }`}
                  >
                    <span>{n}</span>
                  </div>
                ))}
                <span aria-hidden="true" className="h-4 w-px bg-black/15" />
                <div className="flex flex-1 flex-col items-center rounded-lg bg-[#1d1d1f] py-1.5 text-[8px] font-bold text-white">
                  <span>Dev 2</span>
                </div>
              </div>
            </div>
          </>
        )}

        {slug === "quick-search" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="⌘⇧Space" />
            <div className="m-auto w-[92%] overflow-hidden rounded-[16px] border border-white/15 bg-zinc-900/95 p-2 text-white shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-1 text-[8.5px]">
                <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#7CC0FF]">
                  <Search size={10} /> {t("dieu huong", "wi-fi")}<span aria-hidden="true" className="swb-cursor-blink">▏</span>
                </span>
                <span className="font-mono text-[7px] text-zinc-400">{t("680 pt · hai ngăn", "680 pt · two panes")}</span>
              </div>
              <div className="mt-1.5 grid grid-cols-[1.2fr_0.95fr] gap-1.5 text-[7.5px]">
                <div className="space-y-1">
                  <div className="flex items-center justify-between rounded-md bg-[#0071E3] px-1.5 py-1 font-semibold">
                    <span className="truncate">{t("Điều hướng Wi-Fi", "Wi-Fi & VPN")}</span>
                    <span className="font-mono text-[7px] text-blue-100">{t("Ẩn", "Hidden")}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-white/[0.06] px-1.5 py-0.5 text-zinc-300">
                    <span>Docker</span>
                    <span className="font-mono text-[7px]">⌃⌥D</span>
                  </div>
                </div>
                <div className="flex flex-col justify-between rounded-md border border-white/10 bg-white/[0.05] p-1.5">
                  <div className="font-semibold text-white">{t("Chi tiết · Ẩn", "Inspector · Hidden")}</div>
                  <div className="flex gap-1">
                    <span className="rounded bg-[#0071E3] px-1 py-0.5 text-[7px] font-bold">{t("Mở menu", "Open Menu")}</span>
                    <span className="rounded bg-white/10 px-1 py-0.5 text-[7px]">⌥↵</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {slug === "global-shortcuts" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="≤ 40 ms" />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 shadow-lg">
              <WindowDots title={t("Phím tắt toàn cục", "Global shortcuts")} tag={t("Không theo dõi phím", "No Input Monitoring")} />
              <div className="flex items-center justify-between p-2.5 text-[9px]">
                <div className="flex items-center gap-1">
                  {["⌃", "⌥", "⌘", "D"].map((k) => (
                    <kbd
                      key={k}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg border border-black/12 bg-[#f5f5f7] font-mono text-[10px] font-bold text-[#1d1d1f] shadow-2xs ${
                        k === "D" ? "swb-key-tap" : ""
                      }`}
                    >
                      {k}
                    </kbd>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2.5 py-1 font-mono text-[8.5px] font-bold text-(--swb-text-accent)">
                  <Zap size={10} /> ≤ 40 ms p95
                </span>
              </div>
            </div>
          </>
        )}

        {slug === "menu-bar-style" && (
          <>
            <div className="flex items-center justify-between px-2 pt-1.5">
              <span className="rounded-full bg-[#1d1d1f] px-2.5 py-0.5 text-[8.5px] font-semibold text-white shadow-sm">
                {t("Xcode · Tệp", "Xcode · File")}
              </span>
              <span className="h-3.5 w-12 rounded-b-lg bg-black" />
              <span className="swb-anim-float inline-flex items-center gap-1 rounded-full bg-[#0071E3] px-2.5 py-0.5 text-[8.5px] font-semibold text-white shadow-sm">
                <NookBarStatusGlyph style="nookbar" size={10} />
                <span>09:41</span>
              </span>
            </div>
            <div className="m-auto w-[90%] rounded-xl border border-black/10 bg-white/95 p-2.5 shadow-md">
              <div className="flex items-center justify-between text-[8.5px] font-semibold text-[#1d1d1f]">
                <span className="inline-flex items-center gap-1">
                  <Sparkles size={10} className="text-(--swb-text-accent)" /> {t("Tách đôi · Viên nang · Phủ đen", "Split Bar · Pills · Black Out")}
                </span>
                <span className="font-mono text-(--swb-text-accent)">{t("6 kiểu", "6 looks")}</span>
              </div>
              <div className="mt-2 grid grid-cols-6 gap-1.5">
                {["#E5E7EB", "#0071E3", "#18181B", "#DBEAFE", "#09090B", "#EA580C"].map((hex) => (
                  <span
                    key={hex}
                    className="h-4 rounded-md border border-black/10"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        {slug === "spacers-groups-widgets" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="8–80 pt" />
            <div className="m-auto flex w-[90%] flex-col gap-1.5">
              <div className="flex items-center justify-between rounded-xl border border-black/10 bg-white/95 px-2.5 py-2 text-[8.5px] shadow-md">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#1d1d1f] px-2 py-1 font-bold text-white">
                  <Layers size={9.5} /> Dev (3) ▾
                </span>
                <span className="inline-flex items-center gap-1 text-(--swb-text-muted)">
                  <GripHorizontal size={11} /> {t("Chấm tròn 24 pt", "24 pt Dot")}
                </span>
                <span className="rounded-lg bg-[#0071E3]/12 px-2 py-1 font-semibold text-(--swb-text-accent)">
                  ⚡ Widget
                </span>
              </div>
              <div className="mx-auto flex gap-1.5 rounded-xl bg-[#16171F]/95 px-3 py-1.5 text-[8px] font-semibold text-white shadow-lg">
                <span>Git</span>
                <span className="text-zinc-400">·</span>
                <span className="text-[#7CC0FF]">Docker</span>
                <span className="text-zinc-400">·</span>
                <span>Redis</span>
              </div>
            </div>
          </>
        )}

        {slug === "profiles-focus" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Tập trung", "Focus")} />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 p-2 shadow-lg">
              <div className="mb-1.5 flex items-center justify-between text-[8px] font-semibold">
                <span className="inline-flex items-center gap-1 text-[#1d1d1f]">
                  <Moon size={9.5} className="text-(--swb-text-accent)" /> {t("Hồ sơ", "Profiles")}
                </span>
                <span className="font-mono text-(--swb-text-accent)">{t("2 lần kéo", "2 drags")}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[8.5px]">
                {[
                  { p: "Coding", active: true },
                  { p: t("Dọn gọn", "Clean Setup"), active: false },
                ].map((it) => (
                  <div
                    key={it.p}
                    className={`flex items-center justify-between rounded-lg px-2 py-1.5 font-semibold ${
                      it.active
                        ? "bg-[#1d1d1f] text-white"
                        : "border border-black/[0.07] bg-[#f5f5f7] text-[#515154]"
                    }`}
                  >
                    <span>{it.p}</span>
                    {it.active && <Check size={9.5} className="text-[#3898FF]" />}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {slug === "smart-rules" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Quy tắc", "Rules")} />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 shadow-lg">
              <WindowDots title={t("Quy tắc thông minh", "Smart Rules")} tag={t("Ký bằng khoá Keychain", "Signed with a keychain key")} />
              <div className="space-y-1.5 p-2 text-[8.5px]">
                <div className="flex items-center justify-between rounded-lg bg-[#0071E3]/[0.08] px-2 py-1 font-semibold text-(--swb-text-accent)">
                  <span>{t("Vào Wi-Fi → hiện VPN", "Wi-Fi joined → show VPN")}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-[#f5f5f7] px-2 py-1 text-[#515154]">
                  <span className="inline-flex items-center gap-1 font-mono text-[8px]">
                    <KeyRound size={9} className="text-[#1d1d1f]" /> zsh -f · 10 s
                  </span>
                  <span className="font-semibold text-[#1d1d1f]">{t("✓ Đã duyệt", "✓ Approved")}</span>
                </div>
              </div>
            </div>
          </>
        )}

        {slug === "pointer-gestures" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Vuốt ←", "Swipe ←")} />
            <div className="m-auto w-[90%] rounded-xl border border-black/10 bg-white/95 p-2.5 shadow-lg">
              <div className="flex items-center justify-between text-[8.5px] font-semibold text-[#1d1d1f]">
                <span className="inline-flex items-center gap-1.5">
                  <MousePointerClick size={11} className="text-(--swb-text-accent)" /> {t("Dừng 300 ms & vuốt hai ngón", "300 ms dwell & two-finger swipe")}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#f5f5f7]">
                <div className="swb-anim-progress h-full rounded-full bg-[#0071E3]" />
              </div>
            </div>
          </>
        )}

        {slug === "permissions-onboarding" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Hỏi khi bấm", "Asks on click")} />
            <div className="m-auto grid w-[90%] grid-cols-[1.15fr_0.85fr] gap-1.5 text-[8px]">
              <div className="rounded-xl border border-black/10 bg-white/95 p-2 shadow-md">
                <div className="font-bold text-[#1d1d1f]">{t("Cài đặt hệ thống", "System Settings")}</div>
                <div className="mt-1 rounded bg-[#0071E3]/10 px-1.5 py-1 font-semibold text-(--swb-text-accent)">
                  {t("✓ Đã cho phép Trợ năng", "✓ Accessibility allowed")}
                </div>
              </div>
              <div className="swb-anim-float flex flex-col items-center justify-center rounded-xl border border-white/15 bg-[#16171F]/95 p-2 text-white shadow-lg">
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#0071E3] px-2 py-0.5 font-bold">
                  <NookBarStatusGlyph style="nookbar" size={10} />
                  <span>64 pt</span>
                </span>
                <span className="mt-1 font-mono text-[7.5px] text-zinc-400">{t("Bảng hướng dẫn 380 pt", "380 pt helper")}</span>
              </div>
            </div>
          </>
        )}

        {slug === "automation-links" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="nookbar://" />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-white/15 bg-[#111114] p-2.5 text-white shadow-xl">
              <div className="mb-1.5 flex items-center justify-between text-[8px] text-zinc-400">
                <span className="inline-flex items-center gap-1 font-semibold text-white">
                  <Terminal size={9.5} className="text-[#3898FF]" /> {t("Link & AppleScript", "Links & AppleScript")}
                </span>
                <span className="font-mono text-[#7CC0FF]">Shortcuts</span>
              </div>
              <div className="truncate rounded bg-white/[0.06] px-2 py-1 font-mono text-[8px] text-zinc-100">
                $ open &quot;nookbar://profile?name=Coding&quot;<span aria-hidden="true" className="swb-cursor-blink ml-0.5 text-[#3898FF]">▍</span>
              </div>
            </div>
          </>
        )}

        {slug === "spacing-backup" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="2–16 pt" />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 p-2.5 shadow-lg">
              <div className="flex items-center justify-between text-[8.5px] font-semibold text-[#1d1d1f]">
                <span className="inline-flex items-center gap-1">
                  <SlidersHorizontal size={10} className="text-(--swb-text-accent)" /> {t("Khoảng cách: 4 pt", "Spacing: 4 pt")}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[8px] text-(--swb-text-accent)">
                  <Lock size={9} /> {t("Tệp sao lưu", "Backup file")}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e5e5ea]">
                  <div className="swb-spacing-slide h-full w-1/3 rounded-full bg-[#0071E3]" />
                </div>
                <span className="rounded bg-[#f5f5f7] px-1.5 py-0.5 font-mono text-[7.5px] text-[#515154]">
                  {t("Khôi phục của Apple", "Restore Apple's")}
                </span>
              </div>
            </div>
          </>
        )}

        {slug === "crash-safe-scanner" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel="1 s" />
            <div className="m-auto w-[90%] rounded-xl border border-white/15 bg-[#14151C]/95 p-2.5 text-white shadow-xl">
              <div className="mb-1.5 flex items-center justify-between text-[8px]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#7CC0FF]">
                  <ShieldCheck size={10} /> NookBarScanner XPC
                </span>
                <span className="font-mono text-zinc-400">{t("4 cùng lúc", "4 at once")}</span>
              </div>
              <div className="grid grid-cols-4 gap-1 font-mono text-[7.5px]">
                <span className="rounded bg-[#0071E3]/35 py-1 text-center">1 ✓</span>
                <span className="rounded bg-[#0071E3]/35 py-1 text-center">2 ✓</span>
                <span className="rounded bg-white/10 py-1 text-center text-rose-300">100 ms ✕</span>
                <span className="rounded bg-[#0071E3]/35 py-1 text-center">3 ✓</span>
              </div>
            </div>
          </>
        )}

        {slug === "diagnostics-performance" && (
          <>
            <MiniMenuBar fileLabel={file} rightLabel={t("Không mạng", "No network")} />
            <div className="m-auto w-[90%] overflow-hidden rounded-xl border border-black/10 bg-white/95 p-2.5 shadow-lg">
              <div className="flex items-center justify-between text-[8.5px] font-bold text-[#1d1d1f]">
                <span className="inline-flex items-center gap-1">
                  <Activity size={10} className="text-(--swb-text-accent)" /> {t("CPU khi rảnh ≤ 0.3%", "Idle CPU ≤ 0.3%")}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0071E3]/10 px-2 py-0.5 font-mono text-[8px] text-(--swb-text-accent)">
                  <Cpu size={9} /> {t("Ngân sách", "Budget")}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between rounded-lg bg-[#f5f5f7] px-2 py-1 font-mono text-[7.5px] text-[#515154]">
                <span>{t("Mở ấm ≤ 500 ms", "Warm launch ≤ 500 ms")}</span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-[#1d1d1f]">
                  <Command size={8.5} /> {t("0 kết nối", "0 connections")}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
