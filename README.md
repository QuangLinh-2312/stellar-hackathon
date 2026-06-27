# 🚗 StellarDrive: Decentralized Car Rental Escrow (MVP)

[![Stellar](https://img.shields.io/badge/Network-Stellar-blue.svg)](https://stellar.org)
[![Soroban](https://img.shields.io/badge/Smart%20Contract-Soroban-purple.svg)](https://soroban.stellar.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Dự án dự thi Stellar Hackathon** — Giải pháp đặt cọc và thanh toán linh hoạt cho dịch vụ thuê xe tự lái trên nền tảng Smart Contract (Soroban).

---

## 🎯 Tổng quan

**StellarDrive** giải quyết bài toán **niềm tin trong việc đặt cọc** bằng Smart Contract minh bạch và tự động.

### Luồng hoạt động

1. **Đăng bài:** Chủ xe đăng tin cho thuê kèm yêu cầu đặt cọc (VD: 5 XLM).
2. **Đặt cọc:** Khách thuê kết nối ví **Freighter**, bấm "Rent Now" và khóa XLM vào hợp đồng escrow.
3. **Hoàn trả:**
   - **Suôn sẻ:** Chủ xe xác nhận → contract trả 100% tiền cọc cho khách.
   - **Có sự cố:** Chủ xe báo hư hỏng → khách đồng ý → contract chia tiền.
4. **Tranh chấp:** Khách từ chối → Admin can thiệp qua trang `/admin`.

---

## 🚀 Trạng thái dự án

| Tính năng | Trạng thái | Mô tả |
| :--- | :---: | :--- |
| Escrow Contract | ✅ | Rust/Soroban, hỗ trợ `car_id` |
| Wallet Integration | ✅ | Freighter Wallet |
| Owner / Renter Dashboard | ✅ | Real-time, auto-refresh 15s |
| Dispute + Admin Panel | ✅ | `/admin` (chỉ ví admin) |
| Frontend | ✅ | Next.js 16, responsive |

---

## 🛠️ Công nghệ

| Layer | Stack |
|-------|--------|
| Smart Contract | Rust, Soroban SDK v26 |
| Frontend | Next.js 16, React 19, Tailwind CSS v4 |
| Blockchain | `@stellar/stellar-sdk`, `@stellar/freighter-api` |
| Wallet | Freighter (Testnet) |

---

## 📁 Cấu trúc thư mục

```text
stellar-hackathon/
├── contracts/                  # Soroban workspace
│   ├── contracts/escrow/       # Contract chính
│   ├── build.ps1               # Build script (Windows)
│   └── target/wasm32v1-none/release/escrow.wasm
├── frontend/                   # Next.js app
│   └── src/
│       ├── app/                # /, /owner, /renter, /admin
│       └── services/contractService.ts
└── README.md
```

---

## ⚙️ Yêu cầu hệ thống

### Chạy Frontend
- Node.js 18+
- Freighter extension (bật **Testnet**)

### Build & Deploy Contract
- [Rust](https://rustup.rs/) (đã cài `cargo`, `rustc`)
- [Stellar CLI](https://developers.stellar.org/docs/tools/cli) v26+ (`stellar --version`)
- Ví deploy trên testnet (identity trong Stellar CLI, VD: `deployer2`)
- XLM testnet trong ví Freighter để thuê xe (Friendbot)

> **Windows:** Không cần cài `make`. Dùng `stellar contract build` hoặc script `build.ps1` (xem bên dưới).

---

## 💻 Chạy Frontend (local)

```powershell
cd C:\Project\stellar-hackathon\frontend
npm install
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

### Biến môi trường (tùy chọn)

Tạo file `frontend/.env.local`:

```env
NEXT_PUBLIC_CONTRACT_ID=CAFGQHDUN42MJGPJU5SNXED5KAQKI3ISOHR7ZQXULIXVBJ3FYR6CIVEP
# Native XLM on Testnet (không cần trustline)
NEXT_PUBLIC_TOKEN_ADDRESS=CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC
NEXT_PUBLIC_ADMIN_ADDRESS=GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV

# Bật sau khi redeploy contract mới (có car_id)
NEXT_PUBLIC_CONTRACT_HAS_CAR_ID=false
```

---

## 🔨 Build Smart Contract

### Windows (PowerShell) — khuyên dùng

```powershell
cd C:\Project\stellar-hackathon\contracts\contracts\escrow
stellar contract build
```

Hoặc dùng script:

```powershell
# Từ thư mục escrow
.\build.ps1

# Hoặc từ thư mục contracts (có thêm -Test)
cd C:\Project\stellar-hackathon\contracts
.\build.ps1
.\build.ps1 -Test
```

### Linux / macOS

```bash
cd contracts/contracts/escrow
make build      # tương đương: stellar contract build
make test       # build + cargo test
```

### Output sau khi build thành công

```text
contracts/target/wasm32v1-none/release/escrow.wasm
```

---

## 🚀 Deploy Contract lên Testnet

### Bước 0 — Kiểm tra Stellar CLI

```powershell
stellar --version
stellar keys ls
```

Nếu chưa có identity deploy, tạo mới:

```powershell
stellar keys generate deployer2
# Nạp XLM testnet: https://laboratory.stellar.org/#account-creator?network=testnet
```

### Bước 1 — Build WASM

```powershell
cd C:\Project\stellar-hackathon\contracts\contracts\escrow
stellar contract build
```

### Bước 2 — Deploy

```powershell
cd C:\Project\stellar-hackathon\contracts

stellar contract deploy `
  --wasm target\wasm32v1-none\release\escrow.wasm `
  --source deployer2 `
  --network testnet
```

Lệnh in ra **Contract ID** (dạng `C...`). Copy và lưu lại.

### Bước 3 — Initialize (chỉ gọi 1 lần)

Thay `CONTRACT_ID` và `ADMIN_PUBLIC_KEY`:

```powershell
stellar contract invoke `
  --id CONTRACT_ID `
  --source deployer2 `
  --network testnet `
  -- initialize `
  --admin ADMIN_PUBLIC_KEY
```

Admin mặc định của dự án:

```text
GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV
```

> `admin` phải là **public key** (bắt đầu bằng `G...`) của ví sẽ dùng trang `/admin`.

### Bước 4 — Cập nhật Frontend

Sửa `frontend/.env.local`:

```env
NEXT_PUBLIC_CONTRACT_ID=<CONTRACT_ID_MỚI>
NEXT_PUBLIC_CONTRACT_HAS_CAR_ID=true
```

Khởi động lại frontend:

```powershell
cd C:\Project\stellar-hackathon\frontend
npm run dev
```

---

## 🔗 Deployment hiện tại (Testnet)

| Thông tin | Giá trị |
|-----------|---------|
| Network | Stellar Testnet |
| Contract ID | `CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB` |
| Admin | `GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV` |
| Token (native XLM SAC) | `CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC` |
| RPC | `https://soroban-testnet.stellar.org:443` |
| Explorer | [View contract](https://stellar.expert/explorer/testnet/contract/CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB) |

Contract đã bật **`car_id`** (`NEXT_PUBLIC_CONTRACT_HAS_CAR_ID=true`).

---

## 🏆 APAC Stellar Hackathon — Tài liệu nộp bài

Deadline **15/7/2026** · [Nộp tại Rise In](https://www.risein.com/programs/apac-stellar-hackathon)

| Tài liệu | Link |
|----------|------|
| Submission pack (form copy-paste) | [docs/HACKATHON_SUBMISSION.md](docs/HACKATHON_SUBMISSION.md) |
| Pitch deck 7 slides | [docs/PITCH_DECK.md](docs/PITCH_DECK.md) |
| Demo video script ~3 phút | [docs/DEMO_VIDEO_SCRIPT.md](docs/DEMO_VIDEO_SCRIPT.md) |

---

## 💳 Thiết lập ví Freighter

App dùng **XLM native** làm tiền cọc — **không cần trustline**, chỉ cần XLM testnet.

1. Freighter → chọn **Testnet**
2. Nạp XLM miễn phí: https://laboratory.stellar.org/#account-creator?network=testnet
3. Deposit mẫu: **3–6 XLM** tùy xe (đủ số dư + phí gas)

> Nếu `.env.local` còn `NEXT_PUBLIC_TOKEN_ADDRESS` trỏ USDC cũ, xóa hoặc đổi sang địa chỉ XLM ở trên.

---

## 🧪 Test flow end-to-end

1. Cài Freighter → **Testnet** → nạp XLM (Friendbot).
2. Mở `http://localhost:3000` → **Connect Wallet**.
3. Trang chủ → chọn xe → **Rent Now** → ký transaction trong Freighter.
4. **Renter** (`/renter`) — xem rental đang active.
5. Ví **Owner** (địa chỉ `ownerAddress` của xe trong mock data) → `/owner` → **Confirm Return** hoặc **Report Damage**.
6. Nếu có damage claim → Renter **Accept** hoặc **Dispute**.
7. Ví **Admin** → `/admin` → **Resolve Dispute** (nếu có tranh chấp).

---

## 📋 Bảng lệnh nhanh (Windows)

| Mục đích | Lệnh |
|----------|------|
| Build contract | `stellar contract build` (trong `contracts/contracts/escrow`) |
| Build (script) | `.\build.ps1` |
| Chạy frontend | `npm run dev` (trong `frontend`) |
| Build production | `npm run build` |
| Deploy testnet | `stellar contract deploy --wasm ... --source deployer2 --network testnet` |
| Initialize | `stellar contract invoke --id ... -- initialize --admin G...` |

---

## ❓ Xử lý lỗi thường gặp

| Lỗi | Cách xử lý |
|-----|------------|
| Insufficient XLM | Nạp testnet XLM qua Stellar Laboratory (Friendbot) |
| `'make' is not recognized` | Dùng `stellar contract build` hoặc `.\build.ps1` |
| Freighter not found | Cài extension Freighter, refresh trang |
| Admin tab không hiện | Connect đúng ví admin (`GASOYDH5...`) |
| Tên xe sai trên dashboard | Redeploy contract + `CONTRACT_HAS_CAR_ID=true`, hoặc thuê lại để lưu mapping |

---

## 🤝 Liên hệ

- **Tác giả:** Quang Linh
- **Dự án:** Stellar Hackathon / Rise In Ecosystem

---

*StellarDrive — Drive with Stellar Security* 🏆
