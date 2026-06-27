# 🚗 StellarDrive: Decentralized Car Rental Escrow (MVP)

[![Stellar](https://img.shields.io/badge/Network-Stellar-blue.svg)](https://stellar.org)
[![Soroban](https://img.shields.io/badge/Smart%20Contract-Soroban-purple.svg)](https://soroban.stellar.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **Dự án dự thi Stellar Hackathon** - Giải pháp đặt cọc và thanh toán linh hoạt cho dịch vụ thuê xe tự lái trên nền tảng Smart Contract (Soroban).

---

## 🎯 Tổng quan Dự án (MVP Focus)

Để đảm bảo tiến độ và tính khả thi trong giai đoạn Hackathon, **StellarDrive** tập trung vào giải quyết bài toán cốt lõi: **Niềm tin trong việc đặt cọc**. Chúng tôi thay thế quy trình đặt cọc truyền thống bằng Smart Contract minh bạch và tự động.

### Luồng hoạt động chính:
1.  **Đăng bài:** Chủ xe đăng tin cho thuê kèm yêu cầu đặt cọc (VD: 100 USDC).
2.  **Đặt cọc:** Khách thuê kết nối ví **Freighter**, thực hiện "Thuê xe" và khóa 100 USDC vào Hợp đồng thông minh.
3.  **Hoàn trả:** 
    *   **Suôn sẻ:** Chủ xe xác nhận đã nhận xe $\rightarrow$ Hợp đồng tự động trả 100% tiền cọc cho khách.
    *   **Có sự cố:** Chủ xe nhập số tiền phạt (VD: 20 USDC) $\rightarrow$ Khách đồng ý $\rightarrow$ Contract chia tiền: 20 USDC cho chủ, 80 USDC cho khách.
4.  **Trọng tài:** Trong trường hợp tranh chấp, Admin sẽ can thiệp để đưa ra quyết định cuối cùng.

---

## 🚀 Trạng thái Dự án (Hackathon Ready)

| Tính năng | Trạng thái | Mô tả |
| :--- | :---: | :--- |
| **Escrow Contract** | ✅ | Đã deploy và verify trên Testnet. |
| **Wallet Integration** | ✅ | Tích hợp Freighter Wallet hoàn chỉnh. |
| **Conflict Resolution** | ✅ | Xử lý Claim Damage & Dispute thành công. |
| **Dashboard** | ✅ | Giao diện Chủ xe & Khách thuê real-time. |

---

## 🔗 Thông tin Deployment (Testnet)

- **Network:** Stellar Testnet
- **Contract ID:** `CAFGQHDUN42MJGPJU5SNXED5KAQKI3ISOHR7ZQXULIXVBJ3FYR6CIVEP`
- **Admin Key:** `GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV`
- **RPC URL:** `https://soroban-testnet.stellar.org:443`

---

## 🛠️ Công nghệ sử dụng

*   **Smart Contract:** Rust & Soroban (v21+ protocols).
*   **Frontend:** Next.js 14, Tailwind CSS, Lucide Icons.
*   **Blockchain SDK:** `@stellar/stellar-sdk` (v16+), `@stellar/freighter-api`.
*   **Wallet:** Freighter Wallet.

---

## 💻 Hướng dẫn Cài đặt & Chạy local

### 1. Yêu cầu hệ thống
- Node.js v18+
- Freighter Wallet extension (đã bật chế độ Testnet)

### 2. Cài đặt

```bash
# Clone project
git clone https://github.com/QuangLinh-2312/stellar-hackathon.git
cd stellar-hackathon/frontend

# Cài đặt thư viện
npm install

# Chạy development server
npm run dev
```

Truy cập [http://localhost:3000](http://localhost:3000) để trải nghiệm.

---

## 🤝 Liên hệ & Đóng góp

*   **Tác giả:** [Quang Linh]
*   **Dự án cho:** Stellar Hackathon / Rise In Eco-system.

---
*Dự án đã hoàn thành các mục tiêu cốt lõi của MVP cho Hackathon. Chúc mừng!* 🏆