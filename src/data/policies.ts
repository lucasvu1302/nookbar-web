import type { Locale, PolicyPage } from "./schema";

/**
 * No page points at the repository's issues or advisories: the official contact channel is published with the public
 * release (R2, R2.a of SPEC-WEB-2026-11-28-001). The repository's latest release is the one link into it, from the home
 * page's download section (SPEC-NOOKBAR-2026-11-30-001).
 */
const CONTACT_VI = [
  {
    label: "Liên hệ & báo lỗ hổng",
    value: "Kênh liên hệ chính thức sẽ được công bố cùng bản phát hành công khai của NookBar.",
  },
] as const;
const CONTACT_EN = [
  {
    label: "Contact & vulnerability reports",
    value: "NookBar's official contact channel will be published with its public release.",
  },
] as const;

export const POLICY_PAGES: Readonly<Record<Locale, readonly PolicyPage[]>> = {
  vi: [
    {
      slug: "privacy",
      iconName: "ShieldCheck",
      badge: "0 Kết nối mạng · 100% Cục bộ",
      navLabel: "Quyền riêng tư",
      title: "Chính sách quyền riêng tư",
      seoTitle: "Chính sách quyền riêng tư — NookBar cho macOS",
      seoDescription:
        "Chính sách quyền riêng tư của NookBar: 0 kết nối mạng, 0 cookie theo dõi, lưu trữ cục bộ quyền 0700 và chẩn đoán ẩn danh trên máy Mac của bạn.",
      heroLead:
        "NookBar vận hành trọn vẹn trên máy Mac của bạn: ứng dụng không mở kết nối mạng và không thu thập dữ liệu cá nhân. Trang web này không dùng công cụ theo dõi, phân tích hay tài khoản; nhật ký máy chủ của nó được nói rõ ở mục 4.",
      effectiveDate: "2026-11-27",
      summaryMetrics: [
        { label: "Socket mạng trong ứng dụng", value: "0 socket" },
        { label: "Cookie & trình theo dõi web", value: "0 mục" },
        { label: "Quyền thư mục dữ liệu", value: "0700 / 0600" },
      ],
      sections: [
        {
          id: "zero-network",
          title: "1. Cam kết 0 kết nối mạng trong ứng dụng macOS",
          summary:
            "Tiến trình NookBar.app và dịch vụ đồng hành NookBarScanner XPC không mở bất kỳ kết nối mạng nào trong suốt vòng đời chạy.",
          bullets: [
            "Ứng dụng có 0 gói tin phân tích hành vi, 0 báo cáo lỗi tự động từ xa và 0 tác vụ kiểm tra cập nhật chạy ngầm.",
            "Không yêu cầu đăng ký tài khoản, không đồng bộ đám mây và không truyền danh sách ứng dụng thanh menu ra ngoài máy Mac.",
            "Một test của app kiểm rằng mã nguồn không dùng API mạng nào (URLSession, Network); test này chạy trong make check.",
          ],
        },
        {
          id: "local-storage",
          title: "2. Dữ liệu lưu trữ cục bộ trên máy Mac",
          summary:
            "Mọi thiết lập bố cục thanh menu đều nằm trong thư mục người dùng trên máy Mac và thuộc toàn quyền kiểm soát của bạn.",
          bullets: [
            "Thư mục Application Support của com.lucasvu-labs.nookbar được khoá quyền truy cập 0700, còn các tệp cấu hình JSON nguyên tử (settings, profiles, layout, rules, rule-log) được khoá quyền 0600 chỉ cho tài khoản macOS hiện hành đọc ghi.",
            "Khoảng cách biểu tượng thanh menu toàn hệ thống chỉ được ghi vào miền cấu hình máy hiện tại khi bạn bấm Áp dụng khoảng cách (Apply Spacing) và được gỡ sạch ngay khi bấm Khôi phục khoảng cách của Apple (Restore Apple's Spacing).",
            "Khoá ký HMAC-SHA256 chỉ được khởi tạo trong Login Keychain cá nhân trên máy khi bạn chủ động phê duyệt một quy tắc kịch bản dòng lệnh hoặc AppleScript.",
          ],
        },
        {
          id: "ephemeral-redaction",
          title: "3. Dữ liệu tạm trên RAM, sao lưu sạch và nhật ký ẩn danh",
          summary:
            "Các truy vấn tìm kiếm nhanh và ảnh xem trước biểu tượng chỉ tồn tại tạm thời trên bộ nhớ RAM khi bạn thao tác.",
          bullets: [
            "Chuỗi gõ trong bảng tìm kiếm nhanh ⌘⇧Space không bao giờ ghi xuống ổ cứng hay nhật ký hệ thống và được xoá ngay khi đóng bảng.",
            "Ảnh chụp biểu tượng Retina từ ScreenCaptureKit cho khay Nook Shelf, ô kéo thả Studio và phép đo độ sáng thanh menu chỉ giữ trong RAM, không lưu ra tệp.",
            "Nút Sao chép thông tin chẩn đoán (Copy Diagnostics), chức năng xuất nhật ký OSLogStore 1 giờ gần nhất và tệp rule-log chỉ ghi số lượng mục, thời lượng và mã trạng thái; tự động lược bỏ tên ứng dụng, tên hồ sơ, phím tắt, tên màn hình, đường dẫn hình nền, tên mạng Wi-Fi, thiết bị Bluetooth, tên người dùng, URL và nội dung kịch bản.",
            "Tệp xuất từ Export Backup tự động gỡ bỏ chữ ký kịch bản HMAC và trạng thái cấp quyền máy cục bộ trước khi lưu.",
          ],
        },
        {
          id: "web-privacy",
          title: "4. Quyền riêng tư trên trang web nookbar.lucasvu.io.vn",
          summary:
            "Trang giới thiệu sản phẩm phục vụ các tệp tĩnh thuần tuý mà không gắn bất kỳ mã định danh hay bộ đếm bên thứ ba nào.",
          bullets: [
            "Trang web không đặt tệp lưu trữ định danh trên trình duyệt, không dùng bộ nhớ cục bộ để định danh phiên truy cập và không nhúng kịch bản phân tích lưu lượng.",
            "Mọi thao tác trên bàn thử thanh menu, bộ chọn giao diện và ô lọc tính năng đều diễn ra trong bộ nhớ tạm của tab trình duyệt hiện tại.",
            "Bộ chứa của trang web không ghi nhật ký truy cập. Nhật ký lỗi kỹ thuật của nó có thể chứa địa chỉ IP của yêu cầu bị lỗi, và hạ tầng đứng trước trang web có thể ghi nhật ký theo chính sách của họ.",
            "Khi bạn theo một liên kết sang github.com, chính sách quyền riêng tư của GitHub áp dụng ở đó.",
          ],
        },
      ],
      calloutTitle: "Bạn xem và xoá được dữ liệu bất cứ lúc nào",
      calloutBody:
        "Cài đặt › Giới thiệu › Mở thư mục dữ liệu (Settings › About › Open Data Folder) mở thư mục chứa mọi tệp NookBar lưu. Gỡ NookBar và thư mục này vẫn còn để lại: tuỳ chọn của nó (xoá bằng defaults delete com.lucasvu-labs.nookbar), mục keychain \"NookBar shell rule approvals\" (dịch vụ com.lucasvu-labs.nookbar) nếu bạn từng duyệt một script (tìm tên đó trong Keychain Access rồi xoá), khoảng cách mục menu đã áp (chọn Khôi phục khoảng cách của Apple trước khi gỡ), các dòng quyền trong Quyền riêng tư & Bảo mật (Privacy & Security), và mục đăng nhập nếu bạn bật Mở khi đăng nhập (tắt trong Cài đặt chung › Mục đăng nhập, tức General › Login Items).",
      contacts: CONTACT_VI,
    },
    {
      slug: "terms",
      iconName: "Layers",
      badge: "Miễn phí sử dụng · © 2026 LucasVu Labs",
      navLabel: "Điều khoản sử dụng",
      title: "Điều khoản sử dụng",
      seoTitle: "Điều khoản sử dụng — NookBar cho macOS",
      seoDescription:
        "Điều khoản sử dụng NookBar cho macOS 26 trở lên: miễn phí, LucasVu Labs bảo lưu mọi quyền, phân phối ngoài Mac App Store qua GitHub Releases.",
      heroLead:
        "Khi cài đặt hoặc sử dụng NookBar, hay truy cập trang web nookbar.lucasvu.io.vn, bạn đồng ý với các điều khoản sử dụng dưới đây do LucasVu Labs ban hành.",
      effectiveDate: "2026-11-30",
      summaryMetrics: [
        { label: "Chi phí bản quyền", value: "Miễn phí ($0)" },
        { label: "Hệ điều hành hỗ trợ", value: "macOS 26 trở lên" },
        { label: "Chủ sở hữu bản quyền", value: "LucasVu Labs" },
      ],
      sections: [
        {
          id: "license-grant",
          title: "1. Quyền sử dụng miễn phí & quyền sở hữu trí tuệ",
          summary:
            "NookBar được LucasVu Labs cung cấp miễn phí cho người dùng cá nhân lẫn môi trường làm việc chuyên nghiệp, đồng thời bảo lưu toàn bộ quyền tác giả.",
          bullets: [
            "LucasVu Labs cấp cho bạn quyền sử dụng miễn phí, không độc quyền, không chuyển nhượng và có thể thu hồi để cài đặt và chạy NookBar trên các máy Mac thuộc quyền sở hữu hoặc quản lý hợp pháp của bạn.",
            "Toàn bộ mã máy, kiến trúc thiết kế, tên gọi NookBar, biểu trưng squircle xanh Cobalt và tài liệu đi kèm thuộc bản quyền © 2026 LucasVu Labs. Bảo lưu mọi quyền.",
            "Bạn không được đóng gói lại, bán thương mại, gắn mã độc, xoá chữ ký số hoặc phân phối lại bản nhị phân sửa đổi dưới tên gọi NookBar hay LucasVu Labs khi chưa có sự đồng ý bằng văn bản.",
          ],
        },
        {
          id: "system-distribution",
          title: "2. Yêu cầu hệ thống & kênh phân phối chính thức",
          summary:
            "NookBar là ứng dụng gốc Swift 6.2 cho macOS 26 trở lên, đã kiểm trên macOS 27 với Apple silicon. Bản dựng chạy được trên Apple silicon lẫn Intel; máy Intel chỉ chạy tới macOS 26 và chưa được kiểm.",
          bullets: [
            "NookBar được phân phối ngoài Mac App Store, dưới dạng bản dựng trên trang GitHub Releases của ứng dụng, ký ad hoc với Hardened Runtime và chưa được Apple notarize.",
            "Hãy chỉ cài NookBar từ trang GitHub Releases của ứng dụng.",
            "LucasVu Labs có thể cập nhật tính năng, điều chỉnh giới hạn tương thích hệ điều hành hoặc ngừng hỗ trợ các bản dựng thử nghiệm cũ bất kỳ lúc nào mà không cần báo trước.",
          ],
        },
        {
          id: "user-automation",
          title: "3. Tự động hoá của người dùng & giới hạn sử dụng hợp lệ",
          summary:
            "Các công cụ kịch bản, liên kết lệnh và phím tắt trong NookBar được thiết kế để phục vụ quy trình làm việc hợp pháp của chính chủ máy.",
          bullets: [
            "Khi bạn tạo quy tắc tự động chạy câu lệnh shell, dòng lệnh AppleScript, phím tắt toàn cục hoặc gọi liên kết nookbar://, các tác vụ đó thực thi dưới quyền tài khoản macOS của riêng bạn sau khi bạn xác nhận.",
            "Bạn tự chịu trách nhiệm hoàn toàn về nội dung kịch bản, tệp cấu hình sao lưu nhập từ bên ngoài và tác động của các lệnh tự động do chính bạn phê duyệt trên thiết bị.",
            "Không sử dụng NookBar hoặc hạ tầng trang web cho các hành vi phá hoại hệ thống, vượt quyền kiểm soát truy cập trên máy không thuộc quyền quản trị của bạn hoặc gây quá tải dịch vụ.",
          ],
        },
        {
          id: "warranty-liability",
          title: "4. Miễn trừ bảo đảm & giới hạn trách nhiệm",
          summary:
            "Vì NookBar được cung cấp hoàn toàn miễn phí ($0), phần mềm được trao tới tay người dùng theo nguyên trạng kỹ thuật hiện có.",
          bullets: [
            "Trong phạm vi tối đa mà pháp luật hiện hành cho phép, NookBar được cung cấp nguyên trạng (as-is) và không kèm theo bất kỳ cam kết bảo đảm ngầm định hay tường minh nào về tính thương mại hoặc sự tương thích không gián đoạn trên các bản macOS thử nghiệm.",
            "Dù vạch ngăn của NookBar được thiết kế để không mục nào bị khuất khi NookBar dừng, LucasVu Labs không chịu trách nhiệm pháp lý đối với bất kỳ thiệt hại gián tiếp, ngẫu nhiên hay hệ quả nào phát sinh từ quá trình cài đặt hoặc sử dụng phần mềm.",
            "Nếu có điều khoản riêng lẻ nào trong văn bản này không thể thi hành theo luật địa phương, các điều khoản còn lại vẫn giữ nguyên hiệu lực.",
          ],
        },
      ],
      calloutTitle: "Minh bạch, miễn phí và tôn trọng máy Mac của người dùng",
      calloutBody:
        "NookBar được xây dựng từ đặc tả riêng trên các API công khai của AppKit, cộng một selector AppKit riêng tư nằm sau bộ chuyển có đường dự phòng công khai; không quảng cáo, không thuê bao ẩn và không can thiệp vào dữ liệu của ứng dụng khác.",
      contacts: CONTACT_VI,
    },
    {
      slug: "security",
      iconName: "KeyRound",
      badge: "XPC Cô lập · HMAC-SHA256 · 0 Quyền mở đầu",
      navLabel: "Bảo mật & Quyền macOS",
      title: "Bảo mật & Quyền hệ thống macOS",
      seoTitle: "Bảo mật & Quyền macOS — NookBar cho macOS",
      seoDescription:
        "Bảo mật và quyền macOS của NookBar: 0 quyền khi mở đầu, dịch vụ NookBarScanner XPC cô lập, phím tắt Carbon và ký quy tắc kịch bản HMAC-SHA256.",
      heroLead:
        "NookBar tách bạch từng ranh giới đặc quyền trên macOS: khởi chạy ngay với 0 quyền hệ thống, cô lập truy vấn Trợ năng sang tiến trình XPC riêng và ký xác thực từng kịch bản tự động bằng khoá Keychain cá nhân.",
      effectiveDate: "2026-11-30",
      summaryMetrics: [
        { label: "Quyền bắt buộc khi mở đầu", value: "0 quyền" },
        { label: "Chờ quét XPC lâu nhất", value: "1 s" },
        { label: "Chữ ký kịch bản tự động", value: "HMAC-SHA256" },
      ],
      sections: [
        {
          id: "on-demand-permissions",
          title: "1. Nguyên tắc 0 quyền khi mở đầu & 5 quyền macOS hỏi đúng lúc",
          summary:
            "Bạn có thể ẩn gọn vùng Ẩn và Luôn ẩn, mở trình đơn trạng thái và tuỳ biến giao diện ngay lần mở đầu tiên mà không cần cấp bất kỳ quyền TCC nào.",
          bullets: [
            "Bản thân NookBar chỉ hỏi 5 quyền tuỳ chọn khi bạn bấm Cho phép… hoặc Cấp quyền… tương ứng; script bạn duyệt chạy với danh nghĩa NookBar và có thể làm macOS tự hỏi quyền cho những gì script chạm tới: Trợ năng (đọc danh sách biểu tượng ứng dụng khác, kéo thả có gắn thẻ ⌘-drag, Tìm nhanh và uỷ quyền bấm mục ẩn), Ghi màn hình (chụp ảnh Retina 1:1 trên RAM cho Nook Shelf, ô Studio và đo độ sáng thanh menu), Vị trí (đọc tên mạng Wi-Fi cho quy tắc tự động, không đọc toạ độ vị trí), Bluetooth (nhận biết thiết bị âm thanh/ngoại vi cho quy tắc) và Tự động hoá (gửi quy tắc AppleScript 1 dòng tới ứng dụng đích được chọn).",
            "Tuỳ chọn khởi động cùng máy (Open at Login) dùng SMAppService chuẩn của Apple và mặc định tắt cho tới khi bạn tự bật.",
            "NookBar đăng ký phím tắt toàn cục qua giao diện Carbon RegisterEventHotKey nên không yêu cầu quyền Input Monitoring và không bao giờ lắng nghe phím gõ của bạn.",
          ],
        },
        {
          id: "xpc-crash-safety",
          title: "2. Cô lập tiến trình NookBarScanner XPC & chống kẹt biểu tượng",
          summary:
            "Mọi tương tác với cây giao diện của ứng dụng bên thứ ba đều được tách khỏi luồng giao diện chính và áp thời gian chờ nghiêm ngặt.",
          bullets: [
            "Dịch vụ NookBarScanner XPC chạy dưới quyền người dùng thông thường bên trong gói ứng dụng, không có tiến trình nền quyền root; nó đọc qua Trợ năng (scan, menusEnd) cho 4 ứng dụng cùng lúc với giới hạn 100 ms mỗi phần tử, 500 ms phía dịch vụ và 1 s phía ứng dụng, theo sự kiện chứ không theo vòng lặp định kỳ.",
            "Ngoài việc đọc, NookBarScanner chỉ làm một việc: nhấn (AXPress) một mục không còn chỗ trên thanh menu khi bạn nhờ NookBar nhấp trái vào mục đó.",
            "NookBar không dùng MenuBarClientCore riêng tư và không bao giờ sửa cờ isVisible của ứng dụng khác. Vạch ngăn của nó có độ dài theo từng màn hình, và cặp vạch trải rộng khi các màn hình khác bề rộng; khi NookBar thoát, các mục của nó bị gỡ và mọi biểu tượng hiện lại, còn sau khi sập, lần mở kế tiếp bắt đầu với mọi vùng đang hiện (session.lock).",
          ],
        },
        {
          id: "script-integrity",
          title: "3. Ký xác thực kịch bản HMAC-SHA256 & định tuyến lệnh khép kín",
          summary:
            "Quy tắc script chỉ chạy với chữ ký khớp đúng nội dung đã duyệt, còn lệnh từ bên ngoài chỉ đi vào một bộ lệnh đóng.",
          bullets: [
            "Quy tắc shell và AppleScript chỉ được lưu kèm chữ ký HMAC-SHA256 tính trên toàn văn kịch bản bằng khoá bí mật nằm trong Login Keychain; nếu tệp JSON trên ổ đĩa bị chỉnh sửa hoặc được nhập từ bất kỳ bản sao lưu nào (bản sao lưu không mang phê duyệt), quy tắc bị chặn chạy cho tới khi bạn duyệt lại.",
            "Kịch bản đã duyệt chạy trong nhóm tiến trình posix_spawn riêng qua zsh -f với biến môi trường cố định, đóng luồng nhập chuẩn, và cả nhóm bị dừng sau 10 s.",
            "Liên kết nookbar://, lệnh AppleScript và Shortcuts đều đi vào một bộ lệnh đóng, không thể chạy, duyệt hay sửa quy tắc, cũng không xuất dữ liệu; tham số lạ bị bỏ qua, và lệnh tới trước khi NookBar sẵn sàng được giữ lại cho tới lúc đó.",
          ],
        },
        {
          id: "vulnerability-disclosure",
          title: "4. Ký số bản phát hành, bảo vệ máy chủ web & báo cáo lỗ hổng",
          summary:
            "Cả ứng dụng lẫn bộ chứa phục vụ trang web đều được cấu hình để giảm bề mặt tấn công.",
          bullets: [
            "Bản dựng Release của NookBar bật Hardened Runtime. Chúng được ký ad hoc và chưa được Apple notarize, nên macOS sẽ hỏi bạn cho phép lần mở đầu trong Privacy & Security.",
            "Trang web tĩnh chạy trong bộ chứa nginx không đặc quyền; mọi phản hồi mang X-Content-Type-Options, X-Frame-Options, Referrer-Policy và Permissions-Policy, và các trang mang Content-Security-Policy chỉ cho phép script của chính trang.",
            "Kênh báo lỗ hổng riêng tư sẽ được công bố cùng bản phát hành công khai; tới lúc đó, xin đừng công bố lỗ hổng nào bạn tìm thấy.",
          ],
        },
      ],
      calloutTitle: "Báo cáo lỗ hổng bảo mật có trách nhiệm",
      calloutBody:
        "Báo cáo gửi qua kênh riêng tư được công bố cùng bản phát hành sẽ được giữ kín giữa người báo cáo và LucasVu Labs cho tới khi bản sửa được kiểm chứng và phát hành.",
      contacts: CONTACT_VI,
    },
  ],
  en: [
    {
      slug: "privacy",
      iconName: "ShieldCheck",
      badge: "0 Network Sockets · 100% On-Device",
      navLabel: "Privacy Policy",
      title: "Privacy Policy",
      seoTitle: "Privacy Policy — NookBar for macOS",
      seoDescription:
        "NookBar Privacy Policy: zero network connections, zero cookies or trackers, mode 0700 local storage, and redacted diagnostics on your Mac.",
      heroLead:
        "NookBar runs entirely on your Mac: the app opens no network connections and collects no personal data. This website uses no trackers, analytics or accounts; its server logs are described in section 4.",
      effectiveDate: "2026-11-27",
      summaryMetrics: [
        { label: "App network sockets", value: "0 sockets" },
        { label: "Web cookies & trackers", value: "0 items" },
        { label: "Local data file modes", value: "0700 / 0600" },
      ],
      sections: [
        {
          id: "zero-network",
          title: "1. Zero Network Activity in the macOS Application",
          summary:
            "NookBar.app and its embedded NookBarScanner XPC service open no network socket throughout their runtime.",
          bullets: [
            "NookBar performs zero telemetry collection, zero remote crash uploads, and zero background update pings.",
            "There are no user accounts, no cloud sync services, and no transmissions of your menu bar app inventory off your Mac.",
            "A test of the app checks that its source uses no network API (URLSession, Network); it runs in make check.",
          ],
        },
        {
          id: "local-storage",
          title: "2. Local On-Device Storage on Your Mac",
          summary:
            "Every layout preference, profile, and smart rule stays inside your own macOS user account under strict filesystem permissions.",
          bullets: [
            "The Application Support directory for com.lucasvu-labs.nookbar is enforced at mode 0700, and atomic schema-versioned JSON files (settings, profiles, layout, rules, rule-log) are enforced at mode 0600 for your macOS user account only.",
            "Current-host menu bar spacing keys (NSStatusItemSpacing and NSStatusItemSelectionPadding) are written only when you click Apply Spacing and removed immediately when you click Restore Apple's Spacing.",
            "A local HMAC-SHA256 signing key is created inside your personal Login Keychain only if you explicitly approve a shell or AppleScript smart rule.",
          ],
        },
        {
          id: "ephemeral-redaction",
          title: "3. Ephemeral Memory State, Clean Backups & Redacted Logs",
          summary:
            "Interactive search queries and live menu bar thumbnails exist strictly in volatile memory while you use them.",
          bullets: [
            "Queries typed into Quick Search (⌘⇧Space) are never written to disk or system logs and are cleared from memory as soon as the panel closes.",
            "Retina item captures from ScreenCaptureKit for Nook Shelf, Studio zone wells, and menu bar luminance checks stay in RAM only and never touch disk.",
            "Copy Diagnostics, 1-hour OSLogStore log exports, and rule-log entries record only counts, durations, enum states, and versions while stripping app titles, profile names, shortcuts, display names, wallpaper paths, Wi-Fi SSIDs, Bluetooth device names, usernames, URLs, and script contents.",
            "Files produced by Export Backup automatically strip machine permission records and HMAC script signatures before saving.",
          ],
        },
        {
          id: "web-privacy",
          title: "4. Website Privacy on nookbar.lucasvu.io.vn",
          summary:
            "The product site serves static pages and interactive previews without visitor profiling or behavioral scripts.",
          bullets: [
            "This website sets zero browser storage identifiers, loads zero analytics scripts, and fetches zero external font or CDN trackers.",
            "Everything you do in the menu bar playground, the look toggles and the feature filters stays in the memory of your open browser tab.",
            "The site's container keeps no access log. Its technical error log may hold the IP address of a request that failed, and the hosting in front of the site may keep logs under its own policy.",
            "When you follow a link to github.com, GitHub's own privacy statement applies there.",
          ],
        },
      ],
      calloutTitle: "See and remove your data at any time",
      calloutBody:
        "Settings › About › Open Data Folder shows every file NookBar keeps. Removing NookBar and that folder still leaves: its preferences (defaults delete com.lucasvu-labs.nookbar), its keychain item \"NookBar shell rule approvals\" (service com.lucasvu-labs.nookbar) if you ever approved a script (search for that name in Keychain Access and delete it), applied menu item spacing (choose Restore Apple's Spacing before uninstalling), its rows in Privacy & Security, and its login item if you turned on Open at Login (turn it off in General › Login Items).",
      contacts: CONTACT_EN,
    },
    {
      slug: "terms",
      iconName: "Layers",
      badge: "Free to Use · © 2026 LucasVu Labs",
      navLabel: "Terms of Use",
      title: "Terms of Use",
      seoTitle: "Terms of Use — NookBar for macOS",
      seoDescription:
        "NookBar Terms of Use for macOS 26 and later: free to use, all rights reserved by LucasVu Labs, distributed outside the Mac App Store on GitHub Releases.",
      heroLead:
        "By installing or using NookBar, or visiting nookbar.lucasvu.io.vn, you agree to these Terms of Use published by LucasVu Labs.",
      effectiveDate: "2026-11-30",
      summaryMetrics: [
        { label: "Software price", value: "Free ($0)" },
        { label: "Supported OS", value: "macOS 26 and later" },
        { label: "Copyright holder", value: "LucasVu Labs" },
      ],
      sections: [
        {
          id: "license-grant",
          title: "1. Free-to-Use License Grant & Intellectual Property",
          summary:
            "LucasVu Labs provides NookBar free of charge for both personal and professional macOS workflows while retaining all intellectual property rights.",
          bullets: [
            "LucasVu Labs grants you a revocable, non-exclusive, non-transferable, royalty-free license to install and run NookBar on Mac computers that you own or lawfully administer.",
            "All compiled binaries, original architecture, the NookBar name, the Cobalt squircle brand mark, and accompanying documentation are © 2026 LucasVu Labs. All rights reserved.",
            "You may not repackage, sell, bundle with adware, strip code signatures from, or redistribute modified binaries under the NookBar or LucasVu Labs names without prior written permission.",
          ],
        },
        {
          id: "system-distribution",
          title: "2. System Requirements & Official Distribution",
          summary:
            "NookBar is a native Swift 6.2 app for macOS 26 or later, tested on macOS 27 with Apple silicon. The build runs on Apple silicon and Intel; Intel Macs run macOS 26 at most and are untested.",
          bullets: [
            "NookBar ships outside the Mac App Store, as builds on its GitHub Releases page, signed ad hoc with the Hardened Runtime and not notarized by Apple.",
            "Install NookBar only from its GitHub Releases page.",
            "LucasVu Labs may update features, refine OS compatibility boundaries, or retire pre-release builds at any time without prior notice.",
          ],
        },
        {
          id: "user-automation",
          title: "3. User-Configured Automation & Acceptable Use",
          summary:
            "Scripting hooks, URL commands, and global shortcuts execute solely at your direction on your own Mac.",
          bullets: [
            "Shell scripts, single-line AppleScript actions, global shortcuts, and nookbar:// URL commands run under your signed-in macOS user account only after your explicit setup or approval.",
            "You are solely responsible for the scripts, backup files, and automation workflows you author, import, or approve on your machines.",
            "You agree not to misuse NookBar or our web infrastructure to disrupt systems, bypass access controls on machines you do not administer, or abuse public hosting endpoints.",
          ],
        },
        {
          id: "warranty-liability",
          title: "4. Disclaimer of Warranties & Limitation of Liability",
          summary:
            "Because NookBar is provided free of charge ($0), the software is offered on an as-is basis under standard legal disclaimers.",
          bullets: [
            "To the maximum extent permitted by applicable law, NookBar is provided as-is and as-available without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or uninterrupted operation on beta macOS builds.",
            "While NookBar's dividers are designed so no item stays out of view when NookBar ends, LucasVu Labs shall not be liable for indirect, incidental, special, or consequential damages arising from your installation or use of the software.",
            "If any provision of these Terms is held unenforceable under local law, the remaining provisions continue in full force and effect.",
          ],
        },
      ],
      calloutTitle: "Clean-room native craft, free of dark patterns",
      calloutBody:
        "NookBar is built from its own specification on public AppKit APIs, plus one private AppKit selector behind an adapter with a public fallback, with no ads, no hidden subscriptions and no interference with other apps' data.",
      contacts: CONTACT_EN,
    },
    {
      slug: "security",
      iconName: "KeyRound",
      badge: "Isolated XPC · HMAC-SHA256 · 0 Launch Grants",
      navLabel: "Security & Permissions",
      title: "Security & macOS Permissions",
      seoTitle: "Security & macOS Permissions — NookBar for macOS",
      seoDescription:
        "NookBar Security and macOS Permissions: zero launch grants, isolated NookBarScanner XPC, Carbon hotkeys, and Keychain HMAC-SHA256 rule signing.",
      heroLead:
        "NookBar enforces strict privilege boundaries on macOS: launching with zero required system grants, isolating third-party Accessibility reads inside a dedicated XPC service, and signing user script rules with a personal Keychain key.",
      effectiveDate: "2026-11-30",
      summaryMetrics: [
        { label: "Required grants at launch", value: "0 grants" },
        { label: "Longest XPC scan wait", value: "1 s" },
        { label: "Script rule integrity", value: "HMAC-SHA256" },
      ],
      sections: [
        {
          id: "on-demand-permissions",
          title: "1. Zero Launch Grants & 5 Just-in-Time macOS Permissions",
          summary:
            "Hiding Hidden and Always Hidden zones, opening the status menu, and customizing menu bar styles work out of the box with zero macOS TCC grants.",
          bullets: [
            "NookBar itself asks for its 5 optional permissions only when you click Allow… or Grant…; scripts you approve run as NookBar and may trigger macOS's own prompts for whatever they touch: Accessibility (reading third-party status items, automated tagged ⌘-drags, Quick Search, and delegated clicks), Screen Recording (in-memory 1:1 Retina previews for Nook Shelf, Studio wells, and menu bar luminance sampling), Location (Wi-Fi SSID rule matching only, reading zero geographic coordinates), Bluetooth (audio or peripheral device triggers), and Automation (1-line AppleScript rules targeting a chosen app).",
            "Open at Login uses Apple's standard SMAppService API and stays off until you explicitly toggle it on.",
            "Global shortcuts register through Carbon RegisterEventHotKey, meaning NookBar never requires Input Monitoring and never installs keystroke taps.",
          ],
        },
        {
          id: "xpc-crash-safety",
          title: "2. Isolated NookBarScanner XPC & Crash-Safe Bar Recovery",
          summary:
            "Cross-application Accessibility inspection is isolated outside the main UI process under hard timeouts so a hung third-party app cannot freeze your menu bar.",
          bullets: [
            "NookBarScanner runs as an unprivileged XPC service inside the app bundle, with no root daemon; it reads Accessibility (scan and menusEnd) for 4 apps at once, capped at 100 ms per element, 500 ms in the service and 1 s in the app, driven by events rather than a timer.",
            "Beyond reading, NookBarScanner does one thing: it presses (AXPress) a status item that has no room on the menu bar when you ask NookBar to left-click it.",
            "NookBar does not use the private MenuBarClientCore and never changes another app's NSStatusItem.isVisible flag. Its dividers are sized to each display, with a spanning pair when displays differ in width; quitting removes NookBar's items so every icon comes back, and after a crash the next launch starts with every zone shown (session.lock).",
          ],
        },
        {
          id: "script-integrity",
          title: "3. Keychain HMAC-SHA256 Script Signing & Closed Command Routing",
          summary:
            "Script rules run only with a signature that matches the exact text you approved, and outside commands only enter a closed command set.",
          bullets: [
            "Approved shell and AppleScript smart rules are signed with a per-user Login Keychain HMAC-SHA256 key over the exact script text; edited on-disk JSON rules and imported backups, which never carry approvals, refuse to run until approved again in the UI.",
            "Approved scripts run in their own posix_spawn process group via zsh -f with a fixed environment and closed standard input, and the whole group is ended after 10 s.",
            "nookbar:// links, AppleScript verbs and Shortcuts actions map into one closed command set that cannot run, approve or edit rules or export data; unknown parameters are ignored, and commands sent before NookBar is ready wait until it is.",
          ],
        },
        {
          id: "vulnerability-disclosure",
          title: "4. Release Signing, Container Hardening & Responsible Disclosure",
          summary:
            "Both the app and the site's container are configured to keep the attack surface small.",
          bullets: [
            "NookBar's Release builds enable the Hardened Runtime. They are signed ad hoc and not notarized by Apple, so macOS asks you to approve their first open in Privacy & Security.",
            "This static site runs in an unprivileged nginx container; every response carries X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy, and its pages carry a Content-Security-Policy that allows only the site's own scripts.",
            "A private channel for vulnerability reports will be published with the public release; until then, please do not publish a vulnerability you find.",
          ],
        },
      ],
      calloutTitle: "Coordinated vulnerability disclosure",
      calloutBody:
        "Reports sent through the private channel published with the release stay between the reporter and LucasVu Labs until a verified fix ships.",
      contacts: CONTACT_EN,
    },
  ],
};
