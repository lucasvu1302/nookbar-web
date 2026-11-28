import { BRAND_ACCENT_HEX, type EcosystemProject, type Locale } from "./schema";

/**
 * LucasVu Labs' other Mac apps, as their own repositories describe them (checked 2026-11-28):
 * Switchboard `switchboard/app/README.md`, Clarify `clarify/app/README.md`, PureShot `pureshot/AGENTS.md` and
 * `CHANGELOG.md`, Purgr `purgr/README.md`. A project without a public page has no `href` and shows as in
 * development (r3-c2-c3-web-ecosystem-sibling-truth-1 to -4).
 */
export const ECOSYSTEM_PROJECTS: Readonly<
  Record<Locale, readonly EcosystemProject[]>
> = {
  vi: [
    {
      id: "switchboard",
      name: "Switchboard",
      badge: "Menu bar · macOS 26+",
      category: "Tài khoản Claude và dev stack trên thanh menu",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Nhiều tài khoản Claude và dev stack cục bộ, ngay trên thanh menu của một máy Mac.",
      description:
        "Ứng dụng thanh menu và công cụ dòng lệnh swb cho macOS 26 trở lên, sống trong tai thỏ MacBook. Phần cánh tai thỏ được thiết kế quanh cùng dải 48 pt mà NookBar chừa trống khi bật Giữ các mục bên phải tai thỏ.",
      highlights: [
        "Chuyển tài khoản Claude, xem cổng đang mở và tên miền .test của dev stack",
        "Lịch sử clipboard trên máy, dịch nhanh, phụ đề và trình phát nhạc cạnh tai thỏ",
        "Một số tính năng dùng mạng, như dịch bằng khoá API của bạn và đo tốc độ mạng",
      ],
      href: "https://switchboard.lucasvu.io.vn/vi",
      released: true,
    },
    {
      id: "clarify",
      name: "Clarify",
      badge: "System Care · macOS 26+",
      category: "Dọn dẹp, gỡ ứng dụng và bảo vệ máy Mac",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Dọn rác hệ thống, gỡ ứng dụng cùng tàn dư và kiểm tra những gì đang chạy cùng máy Mac.",
      description:
        "Bộ công cụ chăm sóc máy Mac viết bằng Swift 6 cho macOS 26 trở lên. Không có trình quét chạy thường trực; một trình trợ giúp tuỳ chọn, chỉ chạy khi cần, xử lý các tệp thuộc quyền root.",
      highlights: [
        "Smart Care quét rác hệ thống, bảo vệ, hiệu năng, ứng dụng và tệp bừa bộn trong một lần",
        "Gỡ ứng dụng cùng tàn dư ở 14 vị trí, quản lý mục khởi động và phần mở rộng",
        "Space Lens cho thấy dung lượng đĩa, Protection rà LaunchAgents và tiện ích trình duyệt",
      ],
      href: "https://clarify.lucasvu.io.vn/vi",
      released: true,
    },
    {
      id: "pureshot",
      name: "PureShot",
      badge: "Capture · macOS 15+ · Apple silicon",
      category: "Chụp, chú thích và quay màn hình",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Chụp, chú thích, che thông tin và quay màn hình, xử lý hoàn toàn trên máy.",
      description:
        "Ứng dụng Swift 6 cho macOS 15 trở lên trên Apple silicon, đang phát triển. Ảnh chụp, clipboard, lịch sử và tuỳ chọn ở lại trên máy; không telemetry và không tải lên đám mây.",
      highlights: [
        "Chụp vùng, cửa sổ, màn hình và chụp cuộn, kèm nhận dạng chữ",
        "Trình chú thích có công cụ làm mờ và tạo điểm ảnh cho thông tin nhạy cảm",
        "Quay màn hình kèm âm thanh hệ thống, micro và camera",
      ],
      released: false,
    },
    {
      id: "purgr",
      name: "Purgr",
      badge: "Uninstaller · macOS 14+",
      category: "Gỡ ứng dụng và dọn tàn dư",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Gỡ ứng dụng cùng mọi tệp nó rải khắp hệ thống, quản lý mục khởi động và phần mở rộng.",
      description:
        "Ứng dụng gỡ cài đặt gốc cho macOS 14 trở lên, đã dựng và kiểm thử nhưng chưa phát hành. Nó dùng một trình trợ giúp đặc quyền và theo dõi Thùng rác để đề nghị dọn trọn khi một ứng dụng bị bỏ đi.",
      highlights: [
        "Tìm tàn dư của ứng dụng và gỡ chúng cùng ứng dụng một cách an toàn",
        "Quản lý daemon nền, mục khởi động, phần mở rộng và ứng dụng mặc định",
        "Liên kết purgr:// và hành động Shortcuts",
      ],
      released: false,
    },
  ],
  en: [
    {
      id: "switchboard",
      name: "Switchboard",
      badge: "Menu bar · macOS 26+",
      category: "Claude accounts and your dev stack in the menu bar",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Several Claude accounts and your local dev stack, from the menu bar of one Mac.",
      description:
        "A menu bar app and the swb command-line tool for macOS 26 or later that lives in your MacBook's notch. Its notch wings are designed around the same 48 pt band NookBar keeps clear when Keep items right of the notch is on.",
      highlights: [
        "Switch Claude accounts, and see your listening ports and .test domains",
        "A clipboard history kept on your Mac, quick translation, captions and a media player by the notch",
        "Some features use the network, such as translation with your own API key and the speed test",
      ],
      href: "https://switchboard.lucasvu.io.vn/en",
      released: true,
    },
    {
      id: "clarify",
      name: "Clarify",
      badge: "System Care · macOS 26+",
      category: "Cleaning, uninstalling and protection for your Mac",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Clean system junk, uninstall apps with their leftovers, and check what runs with your Mac.",
      description:
        "A Swift 6 care suite for macOS 26 or later. There is no always-on scanner; an optional helper, started only when needed, handles root-owned files.",
      highlights: [
        "Smart Care scans system junk, protection, performance, applications and clutter in one pass",
        "Uninstalls apps with their leftovers across 14 locations, and manages startup items and extensions",
        "Space Lens shows your disk use, and Protection reviews LaunchAgents and browser extensions",
      ],
      href: "https://clarify.lucasvu.io.vn/en",
      released: true,
    },
    {
      id: "pureshot",
      name: "PureShot",
      badge: "Capture · macOS 15+ · Apple silicon",
      category: "Screenshots, annotation and screen recording",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Capture, annotate, redact and record your screen, processed entirely on your Mac.",
      description:
        "A Swift 6 app for macOS 15 or later on Apple silicon, in development. Captures, the clipboard, history and preferences stay on your Mac, with no telemetry and no cloud upload.",
      highlights: [
        "Area, window, screen and scrolling captures, with text recognition",
        "An annotation editor with blur and pixelate tools for sensitive details",
        "Screen recording with system audio, the microphone and the camera",
      ],
      released: false,
    },
    {
      id: "purgr",
      name: "Purgr",
      badge: "Uninstaller · macOS 14+",
      category: "App uninstaller and leftovers cleaner",
      accentHex: BRAND_ACCENT_HEX,
      tagline:
        "Uninstall an app together with the files it spreads across the system, and manage startup items and extensions.",
      description:
        "A native uninstaller for macOS 14 or later, built and tested but not yet released. It uses a privileged helper and watches the Trash to offer a full cleanup when an app is thrown away.",
      highlights: [
        "Finds an app's leftovers and removes them safely together with the app",
        "Manages background daemons, startup items, extensions and default apps",
        "purgr:// links and Shortcuts actions",
      ],
      released: false,
    },
  ],
};
