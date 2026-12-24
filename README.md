# FoSales — Sales Management (FE)

FoSales là nền tảng quản lý bán lẻ dạng SaaS cho nhiều công ty và chi nhánh. Mỗi công ty có dữ liệu riêng. Các cửa hàng cùng công ty dùng chung danh mục sản phẩm và giá bán, đồng thời theo dõi tồn kho, giao dịch và nhân viên theo từng cửa hàng.

## Hướng dẫn sử dụng

### Đăng nhập trên máy phát triển

1. Khởi động API trong dự án **FoSale-BE** bằng `npm run start:dev` với PostgreSQL đã cấu hình.
2. Trong dự án frontend, chạy `npm install` lần đầu, sau đó chạy `npm run dev`. Vite tự đọc `.env.development` và chuyển `/api` đến `http://localhost:3000`. Khi chạy `npm run build`, Vite tự đọc `.env.production`. Không cần chỉnh `.env` giữa hai lệnh.
3. Mở [trang đăng nhập](http://localhost:5173/login), nhập tài khoản theo vai trò bên dưới. Đăng xuất trước khi chuyển sang vai trò khác.

### Tài khoản test trên môi trường local

| Vai trò | Tên đăng nhập | Mật khẩu test dự kiến | Phạm vi |
| --- | --- | --- | --- |
| Super Admin | `superadmin` | `123456` | Toàn nền tảng FoSales |
| Admin công ty | `store@ftm` | `123456` | Các cửa hàng của FoTech |
| Quản lý cửa hàng | `store@dbp01` | `123456` | FTM0001, FoTechMart Điện Biên Phủ |
| Nhân viên | `store0001` | `123456` | FTM0001, FoTechMart Điện Biên Phủ |

> Chỉ dùng cho kiểm thử local. Tên đăng nhập và vai trò đã được đối chiếu với dữ liệu hiện có. Mật khẩu mẫu chưa được xác nhận qua đăng nhập. Trên máy mới, các tài khoản trên không tự tạo khi chạy frontend. Mật khẩu Super Admin do `SUPER_ADMIN_PASSWORD` quy định lúc khởi tạo. Không dùng mật khẩu mẫu cho môi trường thật.

### Thao tác theo vai trò

- **Super Admin** được chuyển đến [Quản trị SaaS](http://localhost:5173/super-admin) sau khi đăng nhập. Tạo gói dịch vụ, thêm công ty, chọn gói và thời hạn sử dụng, sau đó cấp tài khoản admin công ty.
- **Admin công ty** vào **Hệ thống → Cửa hàng và nhân viên** để tạo chi nhánh và cấp tài khoản quản lý. Mở từng cửa hàng để thêm nhân viên. Thiết lập danh mục, sản phẩm và giá bán dùng chung cho các chi nhánh.
- **Quản lý cửa hàng** theo dõi tồn kho, đặt hàng, quản lý hoạt động bán hàng và xem báo cáo trong phạm vi chi nhánh được giao.
- **Nhân viên** vào **Bán hàng (POS)** để quét sản phẩm và thanh toán. Để trả hàng, mở **Quản lý đơn hàng → Chi tiết đơn → Trả theo sản phẩm**, sau đó tra cứu phiếu ở **Trả hàng**. Để nhận hàng, vào **Nhận hàng**, quét mã phiếu giao rồi nhấn Enter, kiểm đếm và xác nhận nhập kho hoặc lưu tạm để tiếp tục sau.

## Công nghệ và giao diện

Giao diện và bản in chỉ dùng Tailwind CSS v4. Xem [quy tắc tạo kiểu](docs/CODE_STYLE.md#6-tailwind).

**Stack:** React 19 · TypeScript · Vite · TailwindCSS v4 · lucide-react · sonner (toast) · React Router · deploy Vercel

## Tài liệu cho dev

- [`docs/CONVENTIONS.md`](docs/CONVENTIONS.md) — cấu trúc thư mục, module, luồng dữ liệu, đặt tên, quy tắc bắt buộc
- [`docs/CODE_STYLE.md`](docs/CODE_STYLE.md) — cách viết TypeScript/React/hook/form, Tailwind, văn phong giao diện
- [`docs/UI_PATTERNS.md`](docs/UI_PATTERNS.md) — màu sắc, UI kit, bố cục trang danh sách, drawer, modal
- [`CLAUDE.md`](CLAUDE.md) — bản tóm tắt quy ước cho AI assistant

## Chạy dự án

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + build ra dist/
npm run preview
```

### Môi trường FoSales

| Môi trường | FE | API |
| --- | --- | --- |
| Development | http://localhost:5173 | Proxy Vite đến http://localhost:3000 |
| Production | https://fosales.fotech.solutions | https://fosales-api.fotech.solutions |

Chạy `npm run build` rồi đưa **nội dung** thư mục dist vào web root của domain FE. Trên Vercel, gắn domain fosales.fotech.solutions và đặt VITE_API_BASE_URL=https://fosales-api.fotech.solutions cho Production nếu đã có biến ghi đè. Build lại sau mỗi lần đổi biến. Không thêm /api vào cuối URL.

Vite ưu tiên .env.development hoặc .env.production theo chế độ. Hai file này chỉ chứa cấu hình công khai. Dùng .env.production.local để ghi đè riêng trên máy. Không đưa mật khẩu, token hoặc khóa bí mật vào biến VITE_*. Xem mục triển khai hai domain trong DEPLOY.md của BE.

## Cấu trúc thư mục

```
src/
├── assets/          # ảnh, logo, font
├── components/
│   ├── common/      # Logo, ComingSoon...
│   ├── layout/      # MainLayout, Sidebar, Header, PageBar (breadcrumb + giờ)
│   └── ui/          # Button, Input, Badge, Card, Modal, Kbd, Avatar, EmptyState
├── config/          # navigation (menu sidebar)
├── hooks/           # useDebounce, useHotkey, useClock, useLocalStorage, useClickOutside
├── lib/             # cn, format (tiền tệ/ngày), http (fetch wrapper), constants
├── modules/
│   └── sales/       # Module Bán hàng (POS)
│       ├── components/
│       ├── hooks/      # useProducts, useInvoices, useSalesStats
│       ├── pages/      # SalesPage
│       ├── services/   # salesService (gọi Backend API)
│       ├── types/
│       └── utils/
├── routes/          # router.tsx + paths.ts
├── styles/          # globals.css (theme Tailwind v4: primary-50..950)
└── types/           # type dùng chung
```

Quy ước import: không dùng file `index.ts` (barrel), import trực tiếp từ file và **luôn dùng alias `@/`** (không dùng `./`, `../`), vd `@/components/ui/Button`, `@/modules/sales/hooks/useProducts`.

Tạo module mới: copy cấu trúc `modules/sales` → `modules/<ten-module>`, thêm route trong `src/routes/router.tsx` và menu trong `src/config/navigation.ts`.

## Màn hình Bán hàng (POS) — `/sales/pos`

- Nhiều hóa đơn song song (tab), tự lưu nháp vào localStorage
- Tìm theo tên (không dấu), SKU, quét mã vạch + Enter để thêm nhanh
- Lọc danh mục, sắp xếp, xem dạng lưới / danh sách, cảnh báo tồn kho
- Chọn khách hàng thành viên, giảm giá theo đ hoặc %, ghi chú
- Thanh toán: tiền mặt (gợi ý mệnh giá, tính tiền thừa), chuyển khoản (QR), thẻ, ví
- Phím tắt: `F2` tìm sản phẩm · `F4` hóa đơn mới · `F9` thanh toán · `Ctrl K` tìm kiếm chung

## Triển khai trên VPS

Xem `DEPLOY.md` trong repo FoSale-BE. Đặt hai repo cùng cấp để Compose build `Dockerfile.production` và dùng Caddy phục vụ FE cùng API trên một tên miền.

## Deploy Vercel

Đã có `vercel.json` (SPA rewrite). Import repo trên Vercel → Framework: Vite → Deploy.
