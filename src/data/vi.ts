import { ECOSYSTEM_PROJECTS } from "./ecosystem";
import { POLICY_PAGES } from "./policies";
import { BRAND_ACCENT_HEX, type ProductConfig } from "./schema";

export const VI_CONFIG: ProductConfig = {
  locale: "vi",
  languageName: "Tiếng Việt",
  seoTitle: "NookBar — Trình quản lý thanh menu thuần Swift cho macOS 26 & 27",
  seoDescription:
    "Sắp xếp và tạo kiểu thanh menu trên macOS 26 trở lên: vùng ẩn an toàn khi sập, đệm tai thỏ 48 pt tuỳ chọn, thanh phụ 1:1 và Tìm nhanh.",
  labels: {
    navFeatures: "Tính năng",
    navPlayground: "Dùng thử",
    navComparison: "So sánh",
    navSafety: "An toàn",
    navAutomation: "Tự động hoá",
    navFaq: "Hỏi đáp",
    navEcosystem: "Hệ sinh thái",
    navDownload: "Tải về",
    primaryNavAriaLabel: "Điều hướng chính",
    mobileNavAriaLabel: "Điều hướng nhanh trên di động",
    categoryGroupAriaLabel: "Nhóm danh mục tính năng",
    heroEyebrow: "Thuần Swift 6.2 · Cho macOS 26 trở lên · Có trên GitHub Releases",
    heroHeadline: "Thanh menu gọn thoáng trong một cú nhấp, ngay quanh tai thỏ.",
    heroSubheadline:
      "Cất biểu tượng vào vùng Ẩn và Luôn ẩn, hiện lại đủ khi NookBar thoát hay sập, mở thanh phụ 1:1 Retina ngay dưới thanh menu và tìm các mục NookBar gọi được tên qua bảng ⌘⇧Space hai ngăn. Với kiểu Split Bar, viên nang lướt theo khi một vùng mở, tới 120 Hz.",
    primaryCta: "Khám phá 16 tính năng",
    secondaryCta: "Thử thanh menu trực tiếp ↓",
    macRequirement:
      "Cho macOS 26 trở lên, đã thử trên Apple silicon với macOS 27 · Ký ad hoc, chưa notarize · Không kết nối mạng · Không cần Input Monitoring",
    heroMetrics: [
      { label: "Chuyển động bề mặt", value: "Tới 120 Hz" },
      { label: "Ngân sách phím tắt p95", value: "≤ 40 ms" },
      { label: "Đệm tai thỏ", value: "48 pt, tuỳ chọn" },
      { label: "Kết nối mạng", value: "NookBar không mở kết nối nào" },
    ],
    featuresPageTitle: "Trọn bộ 16 tính năng làm chủ thanh menu macOS",
    featuresPageSubtitle:
      "Chạm thử 16 tính năng của NookBar qua hoạt cảnh tương tác 30 FPS và bàn thử thanh menu: vạch ngăn theo từng màn hình, đệm tai thỏ 48 pt tuỳ chọn, viên nang Split Bar, khay Nook Shelf và quy tắc script đã duyệt.",
    featuresSeoTitle: "16 Tính năng NookBar — Thanh menu gọn, an toàn cho macOS 26+",
    featuresSeoDescription:
      "Khám phá 16 tính năng NookBar cho macOS 26 trở lên: vùng ẩn theo từng màn hình, đệm tai thỏ 48 pt tuỳ chọn, Split Bar và khay Nook Shelf 1:1.",
    featuresDirectoryTitle: "Danh mục chi tiết 16 tính năng",
    overviewReelBadge: "macOS 26 trở lên · Tổng quan 4 chương chuyển động",
    searchPlaceholder: "Tìm trong 16 tính năng (vd: tai tho, tim kiem, liquid glass, phim tat)...",
    resetFiltersLabel: "Xoá bộ lọc",
    emptySearchTitle: "Không tìm thấy tính năng phù hợp",
    emptySearchDetail:
      "Hãy thử từ khoá khác không dấu hoặc chuyển về nhóm Tất cả để xem trọn bộ 16 tính năng của NookBar.",
    resultsCountTemplate: "Hiển thị {count} / {total} tính năng",
    categoryLabels: {
      all: "Tất cả",
      "zones-notch": "Vùng ẩn & Tai thỏ",
      "bar-search": "Thanh phụ & Phím tắt",
      "style-layout": "Giao diện & Bố cục",
      "automation-safety": "Quy tắc & An toàn",
    },
    openDetailLabel: "Chi tiết tính năng",
    quickPreviewLabel: "Xem nhanh hoạt cảnh",
    closeModalLabel: "Đóng cửa sổ xem nhanh",
    comparisonBadge: "Bên trong NookBar",
    comparisonTitle: "NookBar được xây dựng thế nào",
    comparisonSubtitle:
      "NookBar ẩn bằng các mục trạng thái AppKit công khai của chính nó, đọc ứng dụng khác trong một dịch vụ XPC cô lập và đăng ký phím tắt Carbon. Một selector AppKit riêng tư gọt lề cho mục của chính NookBar, nằm sau một bộ chuyển có đường dự phòng công khai.",
    comparisonNookBarColumn: "NookBar làm gì",
    comparisonLegacyColumn: "Điều đó nghĩa là gì với bạn",
    safetyBadgeTitle: "Kiến trúc an toàn chuẩn macOS gốc",
    safetySectionTitle: "Mọi biểu tượng hiện lại khi thoát hay sập, chỉ xin quyền khi bạn cần, không kết nối mạng",
    safetySectionSubtitle:
      "Mỗi ranh giới dưới đây là một quyết định của chủ dự án trong sổ quyết định của NookBar, được test kiểm lại. NookBar đã kiểm trên macOS 27; macOS 26 được hỗ trợ nhưng chưa kiểm trên máy thật.",
    safetyPillars: [
      {
        title: "Mọi biểu tượng hiện lại khi NookBar thoát hay sập",
        detail:
          "NookBar không tự ẩn mục của ứng dụng khác: nó kéo dài các mục trạng thái AppKit của chính mình, theo kích thước từng màn hình. Khi thoát, các mục đó bị gỡ; sau khi sập hay kill -9, lần mở kế tiếp hiện mọi vùng.",
      },
      {
        title: "Đọc qua Trợ năng, cô lập trong NookBarScanner",
        detail:
          "Ứng dụng khác chỉ được đọc qua Trợ năng bên trong dịch vụ NookBarScanner XPC, với giới hạn 100 ms cho mỗi phần tử và 500 ms cho mỗi lần quét, nên một ứng dụng treo không làm đơ NookBar. Dịch vụ này cũng nhấn một mục không còn chỗ trên thanh.",
      },
      {
        title: "Không kết nối mạng, không cần Input Monitoring, chỉ chạy script đã duyệt",
        detail:
          "Phím tắt toàn cục là Carbon hotkey nên NookBar không bao giờ xin Input Monitoring; quy tắc shell và AppleScript chỉ chạy sau khi bạn duyệt đúng nội dung của chúng, ký bằng khoá HMAC-SHA256 trong keychain đăng nhập, và chạy trong zsh -f tối đa 10 giây.",
      },
    ],
    automationSectionTitle: "Tích hợp gọn với AppleScript, Shortcuts và liên kết nookbar://",
    automationSectionSubtitle:
      "Lệnh từ Raycast, Alfred hay Shortcuts đi qua một bộ lệnh đóng, được giữ lại cho tới khi NookBar sẵn sàng, với nhật ký đã che thông tin.",
    faqBadge: "Câu hỏi thường gặp",
    faqTitle: "Giải đáp nhanh trước khi cài đặt",
    faqSubtitle:
      "Những điều người dùng Mac hay hỏi nhất về macOS 26 và 27, quyền hệ thống, phục hồi sau sự cố và mức dùng pin.",
    ecosystemSectionTitle: "Hệ sinh thái công cụ macOS của LucasVu Labs",
    ecosystemSectionSubtitle:
      "NookBar được phát triển cùng các ứng dụng Swift gốc khác của LucasVu Labs cho máy Mac.",
    ecosystemExploreLabel: "Tìm hiểu dự án",
    ctaTitle: "Trả lại vẻ gọn thoáng cho thanh menu máy Mac ngay hôm nay",
    ctaSubtitle:
      "Swift 6.2 gốc, mọi thứ nằm trên máy Mac của bạn, một bố cục cho cả MacBook có tai thỏ lẫn màn hình rời rộng.",
    ctaPrimaryButton: "Tải NookBar",
    ctaSecondaryButton: "Duyệt danh mục 16 tính năng",
    breadcrumbHome: "Trang chủ",
    breadcrumbFeatures: "Tính năng",
    relatedFeaturesTitle: "Tính năng cùng nhóm kiến trúc",
    backToFeaturesLabel: "Quay lại danh mục 16 tính năng",
    footerTagline:
      "Trình quản lý thanh menu thuần Swift 6.2 cho macOS 26 trở lên. Phát triển bởi LucasVu Labs.",
    footerCopyright:
      "© 2026 LucasVu Labs. Bảo lưu mọi quyền. Mọi dữ liệu nằm trọn trên máy Mac của bạn.",
    footerLegalTitle: "Chính sách",
    policyEffectiveLabel: "Hiệu lực từ",
    policyCrossNavTitle: "Tài liệu chính sách & bảo mật",
    policyContactTitle: "Liên hệ & báo lỗ hổng",
    download: {
      buttonLabel: "Tải từ GitHub Releases",
      tableCaption: "Chọn tệp DMG hợp với máy Mac của bạn",
      chipColumn: "Máy Mac của bạn",
      fileColumn: "Tệp",
      chips: {
        arm64: "Apple silicon (M1 trở lên)",
        x86_64: "Intel",
        universal: "Chưa rõ, hoặc dùng cho nhiều máy Mac (universal)",
      },
      requirement: "Cần macOS 26 trở lên.",
      firstOpenTitle: "Mở lần đầu",
      firstOpenBody:
        "Bản dựng của NookBar được ký ad hoc và chưa được Apple notarize, nên lần đầu mở một bản vừa tải, macOS sẽ từ chối. Chọn Xong (Done), mở Cài đặt hệ thống › Quyền riêng tư & Bảo mật (System Settings › Privacy & Security), rồi bấm Vẫn mở (Open Anyway) cạnh dòng nói về NookBar.",
      quarantineLead: "Hoặc, trước lần mở đầu, gỡ cờ cách ly (quarantine) bằng Terminal:",
      testedNote: "Đến nay NookBar mới được thử trên máy Mac Apple silicon chạy macOS 27.",
    },
    ecosystemInDevelopmentLabel: "Đang phát triển",
    opensInNewTabLabel: "(mở trong thẻ mới)",
    skipToContentLabel: "Bỏ qua tới nội dung",
    clearSearchLabel: "Xoá ô tìm kiếm",
    breadcrumbAriaLabel: "Đường dẫn trang",
    sitemapLabel: "Sơ đồ trang",
    githubOrgLabel: "LucasVu Labs trên GitHub",
    platformBadge: "macOS 26+",
    footerStackLine: "Swift 6.2 · AppKit & SwiftUI · macOS 26 trở lên · không kết nối mạng",
    footerFeatureLinks: [
      { slug: "notch-displays", label: "Đệm tai thỏ" },
      { slug: "secondary-bar", label: "Thanh phụ" },
      { slug: "quick-search", label: "Tìm nhanh hai ngăn" },
      { slug: "menu-bar-style", label: "Sáu kiểu thanh menu" },
    ],
    pauseMotionLabel: "Tạm dừng hoạt cảnh",
    playMotionLabel: "Chạy hoạt cảnh",
  },
  policies: POLICY_PAGES.vi,
  comparisonRows: [
    {
      id: "crash-recovery",
      criterion: "Biểu tượng của bạn khi thoát, sập hay kill -9",
      nookbarValue: "Không tự ẩn mục của ứng dụng khác: khi thoát, vạch ngăn của NookBar bị gỡ; sau khi sập, lần mở kế tiếp hiện mọi vùng",
      legacyValue: "Không gì NookBar làm có thể bỏ khuất một mục, dù nó dừng theo cách nào",
    },
    {
      id: "surface-motion",
      criterion: "Cảm giác khi ẩn và hiện",
      nookbarValue: "Vạch ngăn đổi trong một bước nên biểu tượng không trôi qua thanh; với Split Bar hoặc Pills, viên nang lướt trong 0.20 s theo tần số quét của màn hình, tới 120 Hz",
      legacyValue: "Chuyển động chỉ ở bề mặt của chính NookBar và tắt hẳn khi bật Giảm chuyển động",
    },
    {
      id: "permissions-privacy",
      criterion: "Quyền hệ thống & mạng",
      nookbarValue: "Ẩn vùng và Cài đặt chạy không cần quyền nào; phím tắt Carbon không cần Input Monitoring; không kết nối mạng",
      legacyValue: "Mỗi quyền chỉ được hỏi khi bạn bấm Cho phép… cho một tính năng cần nó",
    },
    {
      id: "macos-compatibility",
      criterion: "macOS 26 và macOS 27",
      nookbarValue: "Đã kiểm trên macOS 27; macOS 26 được hỗ trợ với quy tắc riêng cho cửa sổ và mục của Control Center, chưa kiểm trên máy thật",
      legacyValue: "Trên macOS 27 không quy tắc nào của macOS 26 chạy, nên bố cục đã lưu vẫn khớp",
    },
    {
      id: "scanner-isolation",
      criterion: "Khi một ứng dụng trên thanh menu bị treo",
      nookbarValue: "Việc đọc qua Trợ năng chạy trong dịch vụ NookBarScanner XPC, 4 ứng dụng cùng lúc, giới hạn 100 ms mỗi phần tử và 500 ms mỗi lần quét",
      legacyValue: "Một ứng dụng treo chỉ làm lần đọc chậm hơn, không bao giờ làm đơ thanh menu",
    },
    {
      id: "notch-multidisplay",
      criterion: "MacBook có tai thỏ & màn hình rộng",
      nookbarValue: "Tuỳ chọn chừa 48 pt bên phải tai thỏ (Giữ các mục bên phải tai thỏ, mặc định tắt), và giữ vùng Ẩn mở trên màn hình rộng khi còn đủ chỗ",
      legacyValue: "Tối đa 16 màn hình, mỗi màn hình giữ trạng thái vùng riêng",
    },
  ],
  faqItems: [
    {
      id: "macos-versions",
      question: "NookBar hỗ trợ những phiên bản macOS nào?",
      answer:
        "NookBar cần macOS 26 trở lên. Ứng dụng đã được kiểm trên macOS 27 với Apple silicon; macOS 26 được hỗ trợ nhưng chưa kiểm trên máy thật, và các khác biệt của nó, cửa sổ và mục của Control Center cùng bậc cửa sổ của tấm chắn, được xử lý bằng quy tắc chỉ chạy trên macOS 26.",
    },
    {
      id: "crash-safety",
      question: "Nếu NookBar sập hay bị buộc dừng, biểu tượng trên thanh menu có bị kẹt ở chế độ ẩn không?",
      answer:
        "Không. NookBar không bao giờ tắt cờ NSStatusItem.isVisible của ứng dụng khác và không dùng API ẩn riêng tư. Nó ẩn bằng độ dài các mục trạng thái AppKit của chính mình: khi NookBar thoát hay bị buộc dừng, macOS gỡ các mục đó và mọi biểu tượng hiện lại; lần mở kế tiếp sau khi sập bắt đầu với mọi vùng đang hiện.",
    },
    {
      id: "permissions-needed",
      question: "Tôi có bắt buộc phải cấp quyền Trợ năng hay Ghi màn hình mới dùng được không?",
      answer:
        "Không bắt buộc. Ngay lần mở đầu, chưa cấp quyền nào, bạn đã ẩn hiện được vùng Ẩn và Luôn ẩn. Trợ năng chỉ được hỏi khi bạn muốn NookBar sắp xếp mục, dùng Tìm nhanh hoặc nhấp mục thay bạn; Ghi màn hình là tuỳ chọn, để có hình 1:1 của các mục trong Cài đặt và khay Nook Shelf.",
    },
    {
      id: "notch-and-external",
      question: "Khi tôi dùng MacBook Pro có tai thỏ cắm thêm màn hình rời thì sao?",
      answer:
        "NookBar nhớ trạng thái vùng của tối đa 16 màn hình theo UUID. Khi bật Giữ các mục bên phải tai thỏ (mặc định tắt), nó chừa trống 48 pt bên phải tai thỏ bằng cách chuyển mục ở vùng Hiện sang vùng Ẩn. Trên màn hình rời rộng, Hiện mục Ẩn trên màn đủ chỗ giữ vùng Ẩn hiện khi mọi mục còn vừa, và khép lại trên màn hình hẹp hơn.",
    },
    {
      id: "motion-and-battery",
      question: "Hoạt cảnh có làm tốn pin hay chiếm CPU lúc máy nghỉ không?",
      answer:
        "Display link chỉ chạy trong một lần chuyển 0.18 đến 0.20 s rồi dừng khi đã yên. Lúc máy nghỉ, make measure giữ NookBar trong ngân sách 0.3% CPU và một lần đánh thức mỗi giây, và khi bật Giảm chuyển động mọi thay đổi diễn ra ngay.",
    },
    {
      id: "privacy-and-cost",
      question: "NookBar có thu thập dữ liệu hay gửi thông tin gì ra ngoài không?",
      answer:
        "Không. Cả NookBar lẫn NookBarScanner đều không mở kết nối mạng nào. Cài đặt lưu trong thư mục riêng của NookBar với quyền 0600, Tìm nhanh không giữ nội dung đã gõ sau khi đóng, và Sao chép thông tin chẩn đoán bỏ tên ứng dụng, tên người dùng và tên mạng Wi-Fi.",
    },
  ],
  features: [
    {
      slug: "zones-spanning",
      category: "zones-notch",
      tileLayout: "wide-link",
      sceneKind: "zones-spanning",
      iconName: "Columns3",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "Click / ⌥Click",
      commandLink: "nookbar://toggle",
      badge: "Cốt lõi · Lề 1pt & Nhịp nảy lò xo",
      title: "Ba phân vùng thông minh & Biểu tượng phản hồi lò xo",
      shortDescription:
        "Chia thanh menu thành Hiện, Ẩn và Luôn ẩn với lề mở chỉ 1 pt (9 pt khi bật vạch hoặc mũi tên ‹), vạch ngăn theo kích thước từng màn hình và nhịp nảy lò xo của biểu tượng NookBar mỗi khi vùng Ẩn mở hay đóng.",
      seoTitle: "Phân vùng thanh menu & Cặp vạch ngăn đa màn hình — NookBar",
      seoDescription:
        "Ẩn gọn biểu tượng thanh menu macOS 26+ vào vùng Ẩn và Luôn ẩn với lề 1 pt mảnh, vạch ngăn theo từng màn hình và biểu tượng nảy lò xo.",
      heroLead:
        "Giữ những tiện ích hay dùng ngay cạnh đồng hồ, cất phần còn lại vào vùng Ẩn hoặc Luôn ẩn chỉ bằng một cú nhấp vào biểu tượng NookBar với 12 phong cách tuỳ chọn.",
      highlights: [
        {
          title: "Vạch ngăn đổi trong một bước, theo kích thước từng màn hình",
          detail:
            "Đổi chiều dài vạch ngăn trong một bước nên biểu tượng không trôi qua khoảng trống. Với hai màn hình khác bề rộng, một phần tử đệm giữ dấu « của macOS khỏi thanh menu của màn hình rộng hơn khi bạn dùng nó.",
        },
        {
          title: "Gọt lề ngoài xuống 1 pt khi mở & Nhịp nảy lò xo quanh tâm",
          detail:
            "Cụm 3 phần tử điều khiển của vùng Ẩn khi mở chỉ chiếm 3 pt thay vì 57 pt; mũi tên ‹ xoay 180° còn logo NookBar và SF Symbols nảy lò xo đồng tâm (tự tắt khi bật Giảm chuyển động).",
        },
        {
          title: "Tự thu gọn vùng trên thanh sau 5 s (1–60 s)",
          detail:
            "Vùng vừa mở trên thanh menu tự khép lại sau 5 s (chỉnh được 1–60 s) trừ khi con trỏ đang dừng trên thanh menu hoặc một trình đơn thả xuống đang mở.",
        },
      ],
      safetyNote:
        "NookBar không bao giờ tắt cờ isVisible hệ thống của biểu tượng; mọi phân vùng đều mở toàn bộ khi khởi động và khi thoát ứng dụng.",
      metrics: [
        { label: "Độ rộng vạch mở", value: "1 pt (kẻ: 9 pt)" },
        { label: "Cặp vạch ngăn", value: "Theo từng màn hình" },
        { label: "Tự đóng trên thanh", value: "5 s (1–60 s)" },
      ],
      coveredRequirements: [
        "HIDE-01",
        "HIDE-02",
        "HIDE-04",
        "HIDE-10",
        "HIDE-16",
        "HIDE-17",
        "HIDE-21",
        "HIDE-26",
        "HIDE-27",
        "HIDE-28",
        "HIDE-31",
        "HIDE-32",
        "HIDE-34",
      ],
    },
    {
      slug: "retina-zone-wells",
      category: "zones-notch",
      tileLayout: "standard-link",
      sceneKind: "retina-zone-wells",
      iconName: "LayoutPanelTop",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "⌘,",
      commandLink: "nookbar://settings?section=menu-bar",
      badge: "Studio 4 Không gian · Bento 46pt",
      title: "Cửa sổ Studio 4 không gian & Sân khấu Bento Retina 46 pt",
      shortDescription:
        "Sắp xếp trực quan trong cửa sổ Studio 760 × 540 với 4 không gian: thẻ Hiện có profile đang dùng và nút Add, phía trên hai thẻ Ẩn và Luôn ẩn đặt cạnh nhau trên dải cao 46 pt.",
      seoTitle: "Cửa sổ Studio 4 không gian & Sân khấu Bento Retina — NookBar",
      seoDescription:
        "Sắp xếp thanh menu macOS 26 trở lên trong cửa sổ Studio 4 không gian với thẻ Live Bar và hai thẻ vùng ẩn trên dải 46 pt sắc nét.",
      heroLead:
        "Cửa sổ NookBar Studio 760 × 540 gom gọn 11 mục cài đặt vào 4 không gian trên đỉnh cùng sân khấu Live Bar phía trên hai ngăn Nook Pocket và Vault.",
      highlights: [
        {
          title: "Sân khấu Live Bar & Hai thẻ Bento Nook Pocket / Vault cao 46 pt",
          detail:
            "Đặt Live Bar căn phải trên đỉnh kèm huy hiệu Profile và bảng chọn + Add (Spacer, Group, Widget), bên dưới là hai thẻ Nook Pocket và Vault chặn thả nhầm vào đuôi hệ thống mờ 48%.",
        },
        {
          title: "Định danh mục ổn định trên macOS 26 và 27",
          detail:
            "Giữ các mục có tên như Wi-Fi, Pin, Âm thanh sắp xếp được; trên macOS 26, mục của Control Center không có định danh riêng là mục hệ thống bị khoá, nên không bao giờ chặn lưu bố cục.",
        },
        {
          title: "Thanh báo lệch bố cục: Restore hoặc Keep This Layout",
          detail:
            "Khi thao tác kéo bên ngoài hoặc chế độ tạm thời làm lệch thứ tự so với Profile đang chọn, bạn khôi phục lại ngay hoặc lưu thành bố cục mới chỉ với một cú nhấp.",
        },
      ],
      safetyNote:
        "Mọi chuỗi giao diện trong cả 4 không gian và 11 chuyên mục đều có bản tiếng Anh và bản dịch tiếng Việt đã được duyệt.",
      metrics: [
        { label: "Chiều cao khay kéo", value: "46 pt Retina" },
        { label: "Kiến trúc Studio", value: "4 không gian" },
        { label: "Ngôn ngữ kiểm chứng", value: "VI & EN 100%" },
      ],
      coveredRequirements: [
        "HIDE-07",
        "HIDE-12",
        "HIDE-18",
        "HIDE-19",
        "HIDE-22",
        "HIDE-33",
        "PERF-06",
        "SETT-01",
        "SETT-02",
        "SETT-05",
      ],
    },
    {
      slug: "notch-displays",
      category: "zones-notch",
      tileLayout: "wide-link",
      sceneKind: "notch-displays",
      iconName: "MonitorSmartphone",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Tai thỏ 48pt · UUID màn hình",
      title: "Bảo vệ vùng tai thỏ 48 pt & Ghi nhớ theo từng màn hình",
      shortDescription:
        "Khi bật Giữ các mục bên phải tai thỏ (mặc định tắt), dời các biểu tượng chật chội sang vùng Ẩn để chừa trống 48 pt bên phải tai thỏ, và nhớ vùng của từng màn hình theo UUID.",
      seoTitle: "Bảo vệ tai thỏ MacBook 48pt & Hỗ trợ đa màn hình — NookBar",
      seoDescription:
        "Tuỳ chọn chừa trống 48 pt bên phải tai thỏ MacBook, và giữ vùng Ẩn mở trên màn hình rời rộng nhờ hồ sơ riêng của từng màn hình.",
      heroLead:
        "Trên MacBook có tai thỏ, biểu tượng hết chỗ bên phải phần camera bị dời sang bên trái tai thỏ (đo trên macOS 27; macOS 26 chưa kiểm) và chen vào tiện ích tai thỏ. NookBar giữ từng màn hình cân đối.",
      highlights: [
        {
          title: "Khoảng hở an toàn 48 pt bên phải tai thỏ",
          detail:
            "Khi bật Giữ các mục bên phải tai thỏ, NookBar đo bề rộng các biểu tượng trên MacBook có tai thỏ và chuyển phần tràn sang vùng Ẩn trước khi chúng chen vào tai thỏ.",
        },
        {
          title: "Giữ vùng Ẩn mở trên màn đủ chỗ",
          detail:
            "Khi bật Hiện mục Ẩn trên màn đủ chỗ, vùng Ẩn luôn hiện trên màn hình rời rộng khi mọi mục còn vừa, rồi khép lại trên màn hình tích hợp của MacBook.",
        },
        {
          title: "Hồ sơ trạng thái theo UUID tối đa 16 màn hình",
          detail:
            "Ghi nhớ độc lập lựa chọn đóng mở và chế độ tự thu gọn trên từng màn hình mà không bao giờ ghi UUID màn hình ra nhật ký công khai.",
        },
      ],
      safetyNote:
        "Mọi phép đo tai thỏ đều kiểm tra trạng thái Mission Control và chuyển đổi Space trước khi sắp xếp để không kéo nhầm vị trí.",
      metrics: [
        { label: "Khoảng đệm cạnh tai thỏ", value: "48 pt" },
        { label: "Bộ nhớ màn hình", value: "16 UUID" },
        { label: "Thử lại tối đa", value: "3 lần / mục" },
      ],
      coveredRequirements: ["HIDE-05", "HIDE-08", "HIDE-09"],
    },
    {
      slug: "secondary-bar",
      category: "bar-search",
      tileLayout: "wide-link",
      sceneKind: "secondary-bar",
      iconName: "PanelTopOpen",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://bar",
      badge: "Nook Shelf · Co giãn 0.18 s",
      title: "Khay phụ Nook Shelf kính trung tính & Chuyển động đóng mở mượt",
      shortDescription:
        "Mở khay kính trung tính Nook Shelf bo góc 16 pt ngay dưới thanh menu với ảnh 1:1 Retina, bộ lọc nhóm, nút bung vùng Luôn ẩn co giãn trong 0.18 s và mờ dần 0.15 s khi đóng.",
      seoTitle: "Khay phụ Nook Shelf kính trung tính 1:1 Retina — NookBar",
      seoDescription:
        "Mở khay phụ Nook Shelf kính trung tính bo góc 16 pt dưới thanh menu macOS với biểu tượng 1:1 Retina, lọc nhóm và co giãn 0.18 s.",
      heroLead:
        "Không còn cảnh biểu tượng ẩn bị che khuất dưới trình đơn dài của ứng dụng đang mở. Khay Nook Shelf trượt 16 pt xuống ngay dưới màn hình vừa bấm mà không cướp tiêu điểm.",
      highlights: [
        {
          title: "Ảnh biểu tượng trực tiếp 1:1 Retina & Bộ lọc nhóm tức thì",
          detail:
            "Chụp riêng lớp cửa sổ thanh menu ở đúng tỉ lệ điểm ảnh phần cứng, kèm thanh lọc nhóm và nút bung nhanh vùng Luôn ẩn co giãn khung trong 0.18 s.",
        },
        {
          title: "Uỷ quyền nhấp chuột & dự phòng AXPress khi tràn thanh",
          detail:
            "Nhấp vào biểu tượng trên khay phụ sẽ tạm mở vùng ẩn, gửi cú click gắn thẻ để mở đúng menu gốc hoặc gọi AXPress qua XPC khi thanh chính hết chỗ.",
        },
        {
          title: "Lướt 8 pt và mờ 0.15 s khi đóng",
          detail:
            "350 ms sau khi con trỏ rời khay đã mở bằng rê chuột, cửa sổ lướt lên 8 pt và mờ dần trong 0.15 s; nó không nhận chuột lúc đang mờ, và mở lại giữa chừng sẽ đưa nó trở về.",
        },
      ],
      safetyNote:
        "Ảnh chụp biểu tượng chỉ nằm trên RAM trong phiên chạy, không bao giờ ghi xuống ổ đĩa hay nhật ký.",
      metrics: [
        { label: "Độ phân giải biểu tượng", value: "1:1 Retina" },
        { label: "Co giãn / Đóng khay", value: "0.18 s / 0.15 s" },
        { label: "Tự ẩn khi rời chuột", value: "350 ms" },
      ],
      coveredRequirements: [
        "HIDE-06",
        "BAR-01",
        "BAR-02",
        "BAR-03",
        "BAR-04",
        "BAR-10",
        "BAR-12",
        "BAR-13",
        "BAR-14",
        "BAR-15",
        "BAR-17",
      ],
    },
    {
      slug: "quick-search",
      category: "bar-search",
      tileLayout: "standard-link",
      sceneKind: "quick-search",
      iconName: "Search",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "⌘⇧Space",
      commandLink: "nookbar://search",
      badge: "Hai ngăn 680 pt · Mờ vào 0.16 s",
      title: "Tìm nhanh ⌘⇧Space hai ngăn (680 pt) & Ngăn Inspector trực tiếp",
      shortDescription:
        "Gọi bảng tìm kiếm hai ngăn rộng 680 pt (danh sách 380 pt và chi tiết 299 pt) hiện dần trong 0.16 s mà không cướp tiêu điểm, khớp cả chữ không dấu (đ và d) và có Open Menu, Right-Click.",
      seoTitle: "Tìm nhanh ⌘⇧Space hai ngăn & Điều hướng bàn phím — NookBar",
      seoDescription:
        "Tìm và kích hoạt mọi biểu tượng thanh menu macOS với bảng ⌘⇧Space hai ngăn 680 pt, gõ không dấu (đ/d), ngăn chi tiết và không lưu lịch sử gõ.",
      heroLead:
        "Chạm tới các mục trên thanh menu mà NookBar gọi được tên, không cần rời tay khỏi bàn phím, kể cả những biểu tượng cất sâu trong vùng Luôn ẩn; nhấp vào một mục cần quyền Trợ năng.",
      highlights: [
        {
          title: "Khớp nhanh tiếng Việt không dấu & chữ đ",
          detail:
            "Gõ vài ký tự tên ứng dụng hoặc nhãn trạng thái không dấu, di chuyển vòng bằng ↑ ↓, nhấn Return để mở menu chính hoặc ⌥Return để mở menu chuột phải.",
        },
        {
          title: "Chế độ Navigate the Menu Bar theo thứ tự vật lý",
          detail:
            "Dùng phím ← và → để lướt vòng qua toàn bộ mục trên thanh menu từ trái sang phải ngay khi ô tìm kiếm đang trống ở chế độ điều hướng.",
        },
        {
          title: "Hiện dần 0.16 s, xoá truy vấn ngay khi đóng",
          detail:
            "Kết hợp danh sách 380 pt với ngăn chi tiết 299 pt; khi nhấn Escape, chuỗi tìm kiếm được xoá ngay trong lúc bảng mờ dần 0.12 s.",
        },
      ],
      safetyNote:
        "Nội dung bạn gõ trong Tìm nhanh không bao giờ được lưu xuống tệp cấu hình hay xuất hiện trong nhật ký hệ thống.",
      metrics: [
        { label: "Phím tắt mặc định", value: "⌘⇧Space" },
        { label: "Hiệu ứng mở / đóng", value: "0.16 s / 0.12 s" },
        { label: "Lưu lịch sử gõ", value: "0 ký tự" },
      ],
      coveredRequirements: [
        "SEARCH-01",
        "SEARCH-02",
        "SEARCH-03",
        "SEARCH-04",
        "SEARCH-07",
        "SEARCH-11",
      ],
    },
    {
      slug: "global-shortcuts",
      category: "bar-search",
      tileLayout: "quick-modal",
      sceneKind: "global-shortcuts",
      iconName: "Keyboard",
      accentHex: BRAND_ACCENT_HEX,
      shortcut: "≤ 40 ms p95",
      commandLink: "nookbar://settings?section=shortcuts",
      badge: "Carbon Hotkeys · 0 Input Monitoring",
      title: "Phím tắt toàn cục Carbon cho từng biểu tượng & Profile",
      shortDescription:
        "Gán phím tắt riêng cho từng biểu tượng thanh menu, từng Profile, ẩn biểu tượng NookBar hoặc bật Focus Mode, trong ngân sách 40 ms p95 mà make smoke kiểm, và không cần Input Monitoring.",
      seoTitle: "Phím tắt toàn cục Carbon cho thanh menu macOS — NookBar",
      seoDescription:
        "Đăng ký phím tắt toàn cục Carbon cho từng biểu tượng, Profile và vùng ẩn trên macOS 26 trở lên mà hoàn toàn không cần quyền Input Monitoring.",
      heroLead:
        "Biến mọi biểu tượng thanh menu có định danh ổn định thành một thao tác bàn phím tức thì thông qua trình ghi phím trực quan trong Settings › Shortcuts.",
      highlights: [
        {
          title: "Gán phím tắt riêng cho từng biểu tượng & từng Profile",
          detail:
            "Kích hoạt trực tiếp một tiện ích đang ẩn hoặc chuyển ngay sang Profile làm việc quen thuộc từ bất kỳ ứng dụng nào chỉ bằng một tổ hợp phím.",
        },
        {
          title: "Đăng ký Carbon RegisterEventHotKey không nghe lén bàn phím",
          detail:
            "Không tạo CGEventTap và không dùng IOHIDManager nên NookBar không bao giờ đòi quyền theo dõi bàn phím Input Monitoring của hệ thống.",
        },
        {
          title: "Ngân sách p95 40 ms & báo trùng phím",
          detail:
            "make smoke bấm phím tắt Tìm nhanh 30 lần và báo lỗi nếu p95 vượt 40 ms; Cài đặt báo rõ ngay trên dòng phím tắt khi tổ hợp đã bị ứng dụng khác giữ.",
        },
      ],
      safetyNote:
        "Tổ hợp phím bạn gán cho từng biểu tượng riêng lẻ không bao giờ bị ghi ra nhật ký chẩn đoán công khai.",
      metrics: [
        { label: "Ngân sách p95", value: "≤ 40 ms" },
        { label: "Quyền bàn phím", value: "0 Input Mon." },
        { label: "Ẩn icon NookBar", value: "Hỗ trợ" },
      ],
      coveredRequirements: [
        "HIDE-11",
        "SEARCH-05",
        "SEARCH-06",
        "SEARCH-08",
        "SEARCH-09",
        "SEARCH-10",
        "PERM-06",
        "PERF-03",
      ],
    },
    {
      slug: "menu-bar-style",
      category: "style-layout",
      tileLayout: "wide-link",
      sceneKind: "menu-bar-style",
      iconName: "Sparkles",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Liquid Glass · Split Bar",
      title: "Tuỳ biến Liquid Glass, Split Bar co giãn & Pills",
      shortDescription:
        "Khoác lên thanh menu 6 bộ mẫu một chạm, kính mờ Liquid Glass, hai viên nang Split Bar lướt trong 0.20 s khi một vùng mở, viên thuốc từng mục hoặc phủ đen tai thỏ Notch Blackout.",
      seoTitle: "Tuỳ biến giao diện thanh menu Liquid Glass & Split Bar — NookBar",
      seoDescription:
        "Tuỳ biến thanh menu macOS 26 trở lên với 6 preset, Liquid Glass, viên nang Split Bar lướt mượt, Pills từng mục và cảnh báo tương phản 3:1.",
      heroLead:
        "NookBar vẽ lớp phủ không nhận chuột phía sau thanh menu mà không đổi bất kỳ cài đặt nào của macOS.",
      highlights: [
        {
          title: "Viên nang lướt 0.20 s khi một vùng mở",
          detail:
            "Khi vùng Ẩn mở hay đóng, viên nang Split Bar và Pills lướt tại chỗ theo display link của chính màn hình, tới 120 Hz; Pills đổi số viên thì pha mờ 0.18 s, và lần đọc thiếu mục của NookBar sẽ được đọc lại.",
        },
        {
          title: "6 StylePreset gốc & Giao diện riêng theo màn hình / Profile",
          detail:
            "Chuyển nhanh giữa macOS Look, Studio Cobalt, Obsidian Split, Frosted Pills, Notch Stealth và Warm Sunset, hoặc phủ đen tai thỏ trên MacBook trong khi màn rời giữ kính nổi.",
        },
        {
          title: "Kiểm tra tương phản WCAG 3:1 trực tiếp trên hình nền",
          detail:
            "Đọc bản thu nhỏ 256 px của hình nền màn hình và cảnh báo ngay khi màu phủ làm tỉ lệ tương phản biểu tượng xuống dưới ngưỡng 3:1.",
        },
      ],
      safetyNote:
        "Lớp phủ trong suốt với chuột, tự ẩn khi vào không gian toàn màn hình và dừng hẳn bộ đếm khung ngay khi chuyển cảnh xong.",
      metrics: [
        { label: "Viên nang lướt", value: "0.20 s" },
        { label: "Bộ mẫu có sẵn", value: "6 presets" },
        { label: "Ngưỡng tương phản", value: "< 3:1 báo" },
      ],
      coveredRequirements: [
        "STYLE-01",
        "STYLE-02",
        "STYLE-03",
        "STYLE-04",
        "STYLE-05",
        "STYLE-06",
        "STYLE-07",
        "STYLE-08",
        "STYLE-09",
        "STYLE-10",
        "STYLE-11",
        "STYLE-12",
        "STYLE-13",
        "STYLE-14",
        "STYLE-15",
        "STYLE-16",
      ],
    },
    {
      slug: "spacers-groups-widgets",
      category: "style-layout",
      tileLayout: "quick-modal",
      sceneKind: "spacers-groups-widgets",
      iconName: "GripHorizontal",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Spacers · Groups · Widgets",
      title: "Khoảng cách tuỳ chỉnh, Nhóm gộp biểu tượng & Widget nhanh",
      shortDescription:
        "Kéo thả khoảng đệm 8–80 pt (Trống, Vạch mảnh, Chấm tròn), gom các biểu tượng cùng loại vào một nút Nhóm có đếm số lượng và gắn Widget thao tác nhanh lên thanh menu.",
      seoTitle: "Spacers, Nhóm biểu tượng tuỳ chỉnh & Widgets thanh menu — NookBar",
      seoDescription:
        "Phân tách thanh menu macOS bằng khoảng đệm 8–80pt, gom nhóm biểu tượng ẩn mở khi rê chuột và gắn các Widget điều khiển nhanh theo từng Profile.",
      heroLead:
        "Tổ chức thanh trạng thái theo đúng nhịp thị giác quen tay: phân cụm rõ ràng, mở nhóm ngay khi rê chuột mà không cần giả lập sự kiện chuột cho mục nội bộ.",
      highlights: [
        {
          title: "Khoảng đệm Spacer linh hoạt từ 8 đến 80 pt",
          detail:
            "Ba kiểu hiển thị Blank, Line và Dot gắn riêng theo từng Profile để tạo khoảng thở rõ ràng giữa các cụm tiện ích.",
        },
        {
          title: "Nút Nhóm kèm biểu tượng, vạch ngăn 1 pt & bộ đếm",
          detail:
            "Gom các ứng dụng ít chạm vào một nút đại diện trên thanh chính, hỗ trợ rê chuột để bung danh sách thành viên chuẩn Retina.",
        },
        {
          title: "Widget hành động một chạm thực thi nội bộ",
          detail:
            "Đặt nút mở nhanh bảng Tìm nhanh, Nook Shelf, Focus Mode hoặc Cài đặt (nhãn tối đa 12 ký tự) kích hoạt trực tiếp trong tiến trình.",
        },
      ],
      safetyNote:
        "Khi xoá một nhóm còn chứa thành viên, NookBar luôn hỏi xác nhận để bạn không vô tình làm xáo trộn vị trí các biểu tượng bên trong.",
      metrics: [
        { label: "Độ rộng Spacer", value: "8 – 80 pt" },
        { label: "Kiểu vạch phân cách", value: "Trống, vạch dọc, chấm tròn" },
        { label: "Nhãn Widget tối đa", value: "12 ký tự" },
      ],
      coveredRequirements: [
        "BAR-05",
        "BAR-06",
        "BAR-07",
        "BAR-11",
        "BAR-16",
      ],
    },
    {
      slug: "profiles-focus",
      category: "style-layout",
      tileLayout: "standard-link",
      sceneKind: "profiles-focus",
      iconName: "Layers",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://profile?name=Coding",
      badge: "50 Profiles · Focus Filter",
      title: "Hồ sơ bố cục Profiles, Focus Mode & Clean Setup",
      shortDescription:
        "Lưu tối đa 50 hồ sơ sắp xếp kèm biểu tượng, khoá bảo vệ bố cục và diện mạo riêng; tự chuyển đổi theo chế độ Tập trung của macOS hoặc dọn sạch tức thì khi quay màn hình.",
      seoTitle: "Quản lý Profiles thanh menu, Focus Mode & Clean Setup — NookBar",
      seoDescription:
        "Chuyển đổi tối đa 50 bố cục thanh menu theo công việc, tích hợp bộ lọc Focus của macOS, bật Focus Mode tối giản hoặc Clean Setup khi thuyết trình.",
      heroLead:
        "Mỗi ngữ cảnh làm việc cần một thanh menu khác nhau: lập trình, họp trực tuyến, quay video hướng dẫn hay làm việc trên quán cà phê.",
      highlights: [
        {
          title: "Thuật toán LCS tính số bước kéo ít nhất",
          detail:
            "Bộ lập kế hoạch dãy con chung dài nhất tính số bước ⌘-kéo tối thiểu để đưa thanh menu về đúng thứ tự Profile đã lưu.",
        },
        {
          title: "Khoá Profile & Bộ lọc macOS Focus tự động",
          detail:
            "Profile đã khoá tự khôi phục vị trí nếu bạn lỡ kéo lệch biểu tượng, và kết nối thẳng với System Settings › Focus của macOS.",
        },
        {
          title: "Clean Setup & Focus Mode tự nhớ Profile gốc",
          detail:
            "Giấu toàn bộ biểu tượng sang vùng Luôn ẩn khi chia sẻ màn hình và lưu bền vững Profile cần quay về kể cả sau khi khởi động lại máy.",
        },
      ],
      safetyNote:
        "Nhập và xuất tệp hồ sơ kiểm tra nghiêm ngặt dung lượng dưới 1 MB và chỉ nạp danh sách phân vùng, không bao giờ nạp mã lệnh.",
      metrics: [
        { label: "Số lượng hồ sơ tối đa", value: "50 profiles" },
        { label: "Biểu tượng nhận diện", value: "20 symbols" },
        { label: "Giới hạn tệp nhập", value: "1 MB" },
      ],
      coveredRequirements: [
        "HIDE-14",
        "HIDE-15",
        "PROF-01",
        "PROF-02",
        "PROF-03",
        "PROF-04",
        "PROF-05",
        "PROF-06",
        "PROF-07",
        "PROF-09",
        "PROF-11",
      ],
    },
    {
      slug: "smart-rules",
      category: "automation-safety",
      tileLayout: "wide-link",
      sceneKind: "smart-rules",
      iconName: "Workflow",
      accentHex: BRAND_ACCENT_HEX,
      badge: "16 Triggers · HMAC Keychain",
      title: "Quy tắc tự động theo ngữ cảnh & Kịch bản phê duyệt HMAC",
      shortDescription:
        "Tự động hiện vùng ẩn, mở nhóm biểu tượng hoặc đổi Profile theo 16 nguồn sự kiện ngữ cảnh: mở hoặc đóng ứng dụng, pin yếu, nguồn sạc, Wi-Fi, Bluetooth, màn hình, khung giờ, Sáng/Tối, đổi icon và script.",
      seoTitle: "Quy tắc tự động thanh menu 16 sự kiện & AppleScript an toàn — NookBar",
      seoDescription:
        "Tạo tối đa 200 quy tắc tự động trên thanh menu macOS theo ứng dụng, pin, Wi-Fi, Bluetooth, đổi icon và lệnh shell/AppleScript ký duyệt HMAC-SHA256.",
      heroLead:
        "Thanh menu tự biết lúc nào bạn cần thấy biểu tượng pin, VPN, trình ghi âm hay bộ công cụ họp mà không phải bấm mở thủ công.",
      highlights: [
        {
          title: "16 loại sự kiện, theo sự kiện khi macOS cho phép",
          detail:
            "Gồm 3 sự kiện ứng dụng, 2 trạng thái nguồn, 3 kiểu khớp Wi-Fi, 2 sự kiện Bluetooth, gắn màn hình, Sáng/Tối, khung giờ, đổi biểu tượng, shell và AppleScript. Nguồn sự kiện chỉ chạy khi có quy tắc cần; shell, AppleScript và kiểm biểu tượng lặp lại theo chu kỳ của chúng.",
        },
        {
          title: "Tự hoàn trả trạng thái với hợp đồng thuê vùng (RevealLease)",
          detail:
            "Khi điều kiện kết thúc, NookBar tự thu hồi trạng thái mở tạm thời hoặc chuyển sang khay Nook Shelf nếu thanh chính trên màn tai thỏ đã kín chỗ.",
        },
        {
          title: "Phê duyệt lệnh bằng chữ ký HMAC-SHA256 trong Keychain",
          detail:
            "Mọi quy tắc shell hay AppleScript đều phải được bạn nhấn Approve… với chữ ký khớp từng ký tự trước khi chạy trong zsh -f cô lập tối đa 10 s.",
        },
      ],
      safetyNote:
        "Nhật ký quy tắc chỉ lưu mã định danh và kết quả chạy, không ghi tên mạng Wi-Fi, thiết bị Bluetooth hay nội dung câu lệnh.",
      metrics: [
        { label: "Nguồn sự kiện", value: "16 triggers" },
        { label: "Quy tắc tối đa", value: "200 rules" },
        { label: "Hạn mức chạy script", value: "10 s" },
      ],
      coveredRequirements: [
        "RULE-01",
        "RULE-02",
        "RULE-03",
        "RULE-04",
        "RULE-05",
        "RULE-06",
        "RULE-07",
        "RULE-08",
        "RULE-09",
        "RULE-10",
        "RULE-11",
        "RULE-12",
        "RULE-13",
        "RULE-14",
        "RULE-15",
        "RULE-16",
        "RULE-17",
        "RULE-18",
      ],
    },
    {
      slug: "pointer-gestures",
      category: "zones-notch",
      tileLayout: "quick-modal",
      sceneKind: "pointer-gestures",
      iconName: "MousePointerClick",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Cử chỉ Trackpad · Tấm chắn nhấn",
      title: "Cử chỉ con trỏ, Vuốt hai ngón & Tấm chắn nhấn xám",
      shortDescription:
        "Mở vùng ẩn khi dừng chuột 300 ms, nhấp khoảng trống, cuộn lên hoặc vuốt trái hai ngón, trong khi tấm chắn trong suốt giữ vệt xám của macOS khỏi dải trống của NookBar.",
      seoTitle: "Cử chỉ vuốt Trackpad mở thanh menu & Press Shield — NookBar",
      seoDescription:
        "Mở hoặc đóng nhanh vùng biểu tượng ẩn trên thanh menu macOS bằng dừng chuột, cuộn lăn hoặc vuốt hai ngón, kèm tấm chắn chống vệt xám.",
      heroLead:
        "Phản hồi tự nhiên ngay dưới đầu ngón tay trên Trackpad mà không xung đột khi bạn giữ phím ⌘ để kéo sắp xếp biểu tượng.",
      highlights: [
        {
          title: "Bốn cử chỉ mở & ba cử chỉ thu gọn nhanh",
          detail:
            "Dừng chuột 300 ms, nhấp vào khoảng trống, cuộn lên hoặc vuốt hai ngón sang trái để mở; cuộn xuống, vuốt phải hoặc nhấp lại để khép gọn.",
        },
        {
          title: "Tấm chắn nhấn phủ dải trống",
          detail:
            "Bảng trong suốt, không nhận bàn phím, phủ lên các mục dài của NookBar để nhấn giữ chuột trên dải trống không bị macOS tô xám: cao hơn thanh menu một bậc trên macOS 27, cao hơn cửa sổ trạng thái trên macOS 26, chưa kiểm ở đó.",
        },
        {
          title: "Gắn thẻ sự kiện 0x4E4F4F4B & nhận diện ⌘-kéo",
          detail:
            "Mọi sự kiện chuột nội bộ đều mang thẻ 64-bit cố định để trình lắng nghe tự bỏ qua, và phím ⌘ lập tức tạm dừng bộ đếm rê chuột.",
        },
      ],
      safetyNote:
        "Trình theo dõi cử chỉ chỉ dùng bộ lắng nghe sự kiện chuột của AppKit, không bao giờ theo dõi sự kiện bàn phím.",
      metrics: [
        { label: "Độ trễ dừng chuột", value: "300 ms" },
        { label: "Tấm chắn nhấn", value: "Trong suốt, nhận nhấn" },
        { label: "Thẻ sự kiện nội bộ", value: "0x4E4F4F4B" },
      ],
      coveredRequirements: ["HIDE-03", "HIDE-29", "HIDE-35"],
    },
    {
      slug: "permissions-onboarding",
      category: "automation-safety",
      tileLayout: "wide-link",
      sceneKind: "permissions-onboarding",
      iconName: "KeyRound",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://settings?section=permissions",
      badge: "Trợ lý 380pt · Chào 4 bước",
      title: "Cấp quyền theo nhu cầu, Trợ lý kéo thả & Chào đón 4 bước",
      shortDescription:
        "NookBar chạy ngay cả khi chưa cấp quyền; chỉ hỏi khi bạn bật tính năng cần thiết kèm bảng trợ lý rộng 380 pt có biểu tượng 64 pt để kéo thẳng vào System Settings.",
      seoTitle: "Quản lý quyền macOS minh bạch & Trợ lý kéo thả — NookBar",
      seoDescription:
        "Cấp quyền theo nhu cầu với bảng trợ lý kéo thả cạnh System Settings, màn hình chào 4 bước không tự bật hộp thoại và khởi động cùng máy minh bạch.",
      heroLead:
        "Không tự bật hộp thoại xin quyền lúc vừa khởi động. Mọi quyền Trợ năng, Ghi màn hình, Vị trí, Bluetooth và Tự động hoá đều nêu rõ lý do trước khi bạn nhấn Cho phép….",
      highlights: [
        {
          title: "Bảng trợ lý PermissionHelperPanel 380 pt bám cạnh System Settings",
          detail:
            "Đứng cạnh cửa sổ System Settings với biểu tượng ứng dụng 64 pt kéo thả trực tiếp, xử lý dòng quyền bị macOS gỡ và có nút Restart NookBar khi cần nạp lại quyền.",
        },
        {
          title: "Chạy ngay chế độ cơ bản từ giây đầu không cần quyền",
          detail:
            "Đóng mở phân vùng bằng vạch ngăn, mở menu trạng thái và chỉnh Cài đặt hoạt động đầy đủ trước khi bạn cấp bất kỳ quyền hệ thống nào.",
        },
        {
          title: "Màn hình chào 4 bước & Khởi động cùng máy qua SMAppService",
          detail:
            "Hướng dẫn ngắn gọn 4 bước có thể bỏ qua bất cứ lúc nào, nhớ bước đang dở sau khi mở lại và không tự bật Open at Login khi bạn chưa gạt nút.",
        },
      ],
      safetyNote:
        "Trạng thái quyền chỉ được đọc bằng các hàm kiểm tra không bật hộp thoại làm phiền (AXIsProcessTrusted, CGPreflightScreenCaptureAccess).",
      metrics: [
        { label: "Bảng trợ lý cạnh bên", value: "380 pt · 64 pt" },
        { label: "Màn hình chào đón", value: "4 bước" },
        { label: "Hộp thoại tự bật", value: "0 lần" },
      ],
      coveredRequirements: [
        "PERM-01",
        "PERM-02",
        "PERM-03",
        "PERM-04",
        "PERM-05",
        "PERM-07",
        "PERM-08",
        "PERM-09",
        "PERM-10",
        "PERM-11",
        "PERM-12",
        "HIDE-30",
        "LOGIN-01",
        "LOGIN-02",
        "ONB-01",
        "ONB-02",
        "ONB-03",
        "ONB-04",
      ],
    },
    {
      slug: "automation-links",
      category: "automation-safety",
      tileLayout: "standard-link",
      sceneKind: "automation-links",
      iconName: "Terminal",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://focus",
      badge: "AppleScript · Shortcuts · URL",
      title: "Bộ định tuyến AppleScript, Shortcuts & Liên kết nookbar://",
      shortDescription:
        "Kết nối với Raycast, Alfred, BetterTouchTool, macOS Shortcuts và kịch bản dòng lệnh qua từ điển AppleScript chuẩn cùng hệ thống liên kết nookbar:// an toàn.",
      seoTitle: "Tự động hoá thanh menu với AppleScript, Shortcuts & nookbar:// — NookBar",
      seoDescription:
        "Điều khiển NookBar từ Raycast và Shortcuts bằng từ điển AppleScript chính thức, App Intents và liên kết nookbar:// qua một CommandRouter an toàn.",
      heroLead:
        "Đưa thao tác đóng mở vùng ẩn và chuyển đổi Profile vào mọi luồng tự động trên máy Mac chỉ bằng một câu lệnh ngắn gọn.",
      highlights: [
        {
          title: "Từ điển AppleScript NookBar Suite & App Intents đầy đủ",
          detail:
            "Hỗ trợ đóng mở vùng ẩn, mở Tìm nhanh, liệt kê biểu tượng, uỷ quyền click trái/phải theo tên và chuyển đổi Profile ngay trong Shortcuts.",
        },
        {
          title: "Hàng đợi khởi động giữ tới 16 lệnh sớm",
          detail:
            "Các lệnh gọi tới ngay lúc NookBar vừa mở được xếp hàng cho tới khi lượt quét thanh menu đầu tiên hoàn tất rồi mới chạy chính xác.",
        },
        {
          title: "Tập lệnh đóng & chặn leo thang đặc quyền",
          detail:
            "CommandRouter chỉ chấp nhận danh sách hành động cố định đã định nghĩa và không cho phép lệnh bên ngoài tạo hay phê duyệt quy tắc shell.",
        },
      ],
      safetyNote:
        "Không một liên kết bên ngoài nào có thể kích hoạt lệnh hệ thống tuỳ ý hoặc ghi tên ứng dụng ra nhật ký.",
      metrics: [
        { label: "Hàng đợi lúc khởi động", value: "16 lệnh" },
        { label: "Hành động Shortcuts", value: "5 intents" },
        { label: "Đường dẫn nookbar://", value: "8 lệnh" },
      ],
      coveredRequirements: [
        "AUTO-01",
        "AUTO-02",
        "AUTO-03",
        "AUTO-04",
        "AUTO-05",
        "AUTO-06",
        "AUTO-07",
        "AUTO-08",
      ],
    },
    {
      slug: "spacing-backup",
      category: "style-layout",
      tileLayout: "quick-modal",
      sceneKind: "spacing-backup",
      iconName: "SlidersHorizontal",
      accentHex: BRAND_ACCENT_HEX,
      badge: "Spacing 2–16pt · Sao lưu sạch",
      title: "Tinh chỉnh khoảng cách hệ thống & Sao lưu cấu hình sạch",
      shortDescription:
        "Thu hẹp khoảng cách giữa mọi biểu tượng trên thanh menu (2–16 pt) để chứa được nhiều tiện ích hơn bên phải tai thỏ, kèm sao lưu cấu hình tự động lọc bỏ khoá máy.",
      seoTitle: "Chỉnh khoảng cách biểu tượng thanh menu macOS & Sao lưu — NookBar",
      seoDescription:
        "Chỉnh khoảng cách biểu tượng thanh menu macOS từ 2–16pt có nút khôi phục chuẩn Apple một chạm, kèm sao lưu cấu hình sạch giữa nhiều máy.",
      heroLead:
        "Thêm chỗ trống bên phải tai thỏ trên màn hình MacBook nhỏ gọn mà vẫn quay về mặc định của Apple bất cứ lúc nào chỉ bằng một nút bấm.",
      highlights: [
        {
          title: "Điều chỉnh Spacing (2–16 pt) & Padding (2–12 pt)",
          detail:
            "Chỉ ghi hai khoá khoảng cách cho máy Mac hiện tại khi bạn nhấn Apply Spacing, và xoá sạch về mặc định khi nhấn Restore Apple's Spacing.",
        },
        {
          title: "Lưu tệp JSON nguyên tử có schemaVersion & quyền 0600",
          detail:
            "Mọi thay đổi cài đặt được gom lưu nguyên tử sau 300 ms yên tĩnh trong thư mục bảo vệ chế độ 0700 và tự cách ly tệp bản nháp cũ.",
        },
        {
          title: "Reset All Settings & Sao lưu tự tước bỏ chữ ký nhạy cảm",
          detail:
            "Đặt lại cài đặt không chạm vào khoảng cách hệ thống; bản sao lưu xuất sang máy khác tự loại bỏ chữ ký HMAC kịch bản.",
        },
      ],
      safetyNote:
        "Quy tắc từ bản sao lưu nhập sang máy mới luôn yêu cầu bạn xem lại và nhấn Approve… trước khi bất kỳ lệnh shell nào được chạy.",
      metrics: [
        { label: "Khoảng cách biểu tượng", value: "2 – 16 pt" },
        { label: "Đệm vùng chọn", value: "2 – 12 pt" },
        { label: "Quyền tệp dữ liệu", value: "0600 / 0700" },
      ],
      coveredRequirements: [
        "BAR-08",
        "BAR-09",
        "SETT-03",
        "SETT-04",
        "DATA-01",
        "DATA-02",
        "DATA-04",
        "DATA-05",
      ],
    },
    {
      slug: "crash-safe-scanner",
      category: "automation-safety",
      tileLayout: "standard-link",
      sceneKind: "crash-safe-scanner",
      iconName: "ShieldCheck",
      accentHex: BRAND_ACCENT_HEX,
      badge: "XPC Scanner · Tự khép khe",
      title: "NookBarScanner XPC cô lập & tự sửa vạch ngăn lệch chỗ",
      shortDescription:
        "Tách riêng việc đọc qua Trợ năng sang dịch vụ NookBarScanner XPC (4 ứng dụng cùng lúc, tối đa 1 s mỗi lần quét), kiểm tra DragGuard trước mọi thao tác kéo, và đưa mục bạn kéo vào giữa cụm điều khiển của vùng Ẩn và biểu tượng về lại vùng Ẩn.",
      seoTitle: "Kiến trúc NookBarScanner XPC an toàn & Tự phục hồi — NookBar",
      seoDescription:
        "Kiến trúc hai tiến trình của NookBar: dịch vụ XPC NookBarScanner cô lập lỗi, DragGuard và việc sửa cẩn thận mục bị kẹt giữa vạch ngăn và biểu tượng.",
      heroLead:
        "Một tiện ích thường trực trên thanh menu phải bền bỉ: không treo theo ứng dụng khác, không kéo nhầm khi chuyển màn hình, và chỉ sửa vạch ngăn của chính mình khi bạn đang nghỉ tay.",
      highlights: [
        {
          title: "NookBarScanner XPC đọc 4 ứng dụng cùng lúc (tối đa 1 s)",
          detail:
            "Đặt giới hạn 100 ms mỗi phần tử, 500 ms mỗi lần quét phía dịch vụ và 1 s phía ứng dụng qua kết nối XPC tới dịch vụ đi kèm của chính nó; quét theo sự kiện, không theo vòng lặp định kỳ.",
        },
        {
          title: "DragGuard chặn kéo giả lập lúc bạn đang thao tác",
          detail:
            "Tạm dừng kéo giả lập khi đang bật Zoom, ẩn thanh menu, mở Mission Control, mở Spotlight, đang chuyển Space hoặc khi bạn đang nhấn giữ chuột.",
        },
        {
          title: "Phục hồi sau sự cố & đưa mục kẹt về vùng Ẩn (3 lần / 10 phút)",
          detail:
            "Sau khi sập, lần mở kế tiếp bắt đầu với mọi vùng đang hiện (session.lock); mục bạn kéo vào giữa cụm điều khiển của vùng Ẩn và biểu tượng được đưa về vùng Ẩn một lần, tối đa 3 lần trong 10 phút.",
        },
      ],
      safetyNote:
        "Tệp JSON lỗi định dạng được giữ lại thành tối đa 5 bản sao có gắn nhãn thời gian .unreadable thay vì bị ghi đè mất dữ liệu.",
      metrics: [
        { label: "Chờ quét lâu nhất", value: "1 s (4 ứng dụng)" },
        { label: "Sau khi sập", value: "Mọi vùng đều hiện" },
        { label: "Giới hạn đưa về", value: "3 / 10 phút" },
      ],
      coveredRequirements: [
        "SCAN-01",
        "SCAN-02",
        "SCAN-03",
        "SCAN-04",
        "SCAN-05",
        "SCAN-06",
        "SCAN-07",
        "SCAN-08",
        "DATA-03",
        "DATA-06",
        "DATA-07",
        "HIDE-23",
        "HIDE-24",
        "HIDE-25",
        "PERF-07",
        "PERF-08",
      ],
    },
    {
      slug: "diagnostics-performance",
      category: "automation-safety",
      tileLayout: "quick-modal",
      sceneKind: "diagnostics-performance",
      iconName: "Activity",
      accentHex: BRAND_ACCENT_HEX,
      commandLink: "nookbar://settings?section=about",
      badge: "≤ 0.3% CPU · 0 Socket mạng",
      title: "Chẩn đoán ẩn danh Sao chép thông tin chẩn đoán & Ngân sách khi nghỉ",
      shortDescription:
        "Ngân sách make measure: 0.3% CPU và một lần đánh thức mỗi giây khi nghỉ, Sao chép thông tin chẩn đoán không chứa tên riêng, xuất nhật ký giờ gần nhất và không kết nối mạng.",
      seoTitle: "Ngân sách CPU khi nghỉ & Chẩn đoán ẩn danh — NookBar",
      seoDescription:
        "Ngân sách 0.3% CPU khi nghỉ, chẩn đoán ẩn danh Sao chép thông tin chẩn đoán, xuất nhật ký giờ gần nhất, khởi động ấm trong 500 ms và không kết nối mạng.",
      heroLead:
        "Ngân sách hiệu năng và quyền riêng tư của NookBar được kiểm bằng make measure và make smoke trên máy Mac của nhà phát triển.",
      highlights: [
        {
          title: "Ngân sách khi nghỉ: ≤ 0.3% CPU, ≤ 1 wakeup/s, ≤ 24 MB",
          detail:
            "make measure còn kiểm biểu tượng thanh menu hiện trong 500 ms khi khởi động ấm và lần chuyển kiểu giữ đúng nhịp khung hình.",
        },
        {
          title: "Sao chép thông tin chẩn đoán không chứa dữ liệu cá nhân & xuất nhật ký OSLogStore 1 giờ",
          detail:
            "Chỉ ghi phiên bản, số lượng mục mỗi vùng và mã trạng thái; không bao giờ xuất tên tài khoản, tên ứng dụng, tên Wi-Fi hay chuỗi canary riêng tư.",
        },
        {
          title: "Không socket mạng trong ứng dụng lẫn dịch vụ XPC",
          detail:
            "Không gửi phân tích, không tải bản cập nhật ngầm và không mở bất kỳ kết nối mạng nào từ tiến trình ứng dụng lẫn dịch vụ XPC.",
        },
      ],
      safetyNote:
        "Nút Mở thư mục dữ liệu và Reveal Unreadable File trong Settings › About giúp bạn kiểm tra minh bạch mọi tệp JSON cục bộ trên máy.",
      metrics: [
        { label: "Ngân sách CPU khi nghỉ", value: "≤ 0.3%" },
        { label: "Khởi động ấm", value: "≤ 500 ms" },
        { label: "Kết nối mạng", value: "NookBar không mở kết nối nào" },
      ],
      coveredRequirements: [
        "DIAG-01",
        "DIAG-02",
        "DIAG-03",
        "DIAG-04",
        "DIAG-05",
        "DIAG-06",
        "PERF-01",
        "PERF-02",
        "PERF-04",
        "PERF-05",
        "PERF-09",
      ],
    },
  ],
  automationExamples: [
    {
      kind: "URL Scheme",
      code: 'open "nookbar://toggle" && open "nookbar://profile?name=Coding"',
      summary: "Đổi nhanh phân vùng ẩn hoặc chuyển sang hồ sơ Coding từ Raycast, Alfred và kịch bản dòng lệnh.",
    },
    {
      kind: "AppleScript",
      code: 'tell application "NookBar" to click item "Wi-Fi" with secondary',
      summary: "Uỷ quyền mở trình đơn chuột phải của bất kỳ biểu tượng nào ngay cả khi đang cất trong vùng ẩn.",
    },
    {
      kind: "Shortcuts",
      code: "Switch Menu Bar Profile → Clean Setup · Open Quick Search",
      summary: "Kết hợp trực tiếp các hành động App Intents gốc của NookBar vào luồng tự động hoá Shortcuts trên macOS.",
    },
  ],
  ecosystem: ECOSYSTEM_PROJECTS.vi,
};
