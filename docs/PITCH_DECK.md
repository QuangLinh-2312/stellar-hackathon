# StellarDrive — Pitch Deck (7 slides)

> Copy từng slide vào Google Slides / PowerPoint / Canva.  
> Track đề xuất: **Local Finance & Real-World Access**  
> Ngôn ngữ pitch: **Tiếng Việt** (slide có thể song ngữ Việt + Anh).

---

## Slide 1 — Title

**StellarDrive**  
*Decentralized car rental escrow on Stellar Soroban*

- Quang Linh · APAC Stellar Hackathon 2026
- Testnet live · Freighter wallet · Soroban smart contract
- GitHub: `stellar-hackathon`

**Speaker note:**  
"Xin chào, em là [tên]. StellarDrive giải quyết bài toán tin cậy khi đặt cọc thuê xe — bằng escrow contract trên Stellar, không cần trung gian giữ tiền."

---

## Slide 2 — Problem

### Vấn đề: Niềm tin khi đặt cọc thuê xe

| Bên | Pain point |
|-----|------------|
| **Khách thuê** | Chuyển cọc trước → sợ chủ xe không trả lại |
| **Chủ xe** | Giao xe → sợ khách không trả, hư hỏng |
| **Nền tảng** | Giữ tiền tập trung → chi phí cao, minh bạch thấp |

**Thị trường VN/SEA:** Thuê xe tự lái, Grab rental, peer-to-peer đang tăng — **cọc** là nút thắt lớn nhất.

**Speaker note:**  
"Không ai muốn chuyển 5–10 triệu cho người lạ trên Facebook. App trung gian thì lại lấy phí và giữ tiền."

---

## Slide 3 — Solution

### StellarDrive = Escrow minh bạch trên Soroban

- Khách **khóa tiền cọc** vào smart contract (không vào ví cá nhân chủ xe)
- Trả xe suôn sẻ → **tự động hoàn cọc**
- Có tranh chấp → **quy trình damage + dispute + admin** trên chain
- Frontend đơn giản: Explore → Rent → Owner / Renter / Admin dashboard

**Khác biệt:** Core logic **on-chain**, UI chỉ là lớp tương tác.

**Speaker note:**  
"Tiền nằm trong contract, rule rõ ràng, không ai tự ý rút."

---

## Slide 4 — How it works

```text
[Khách] Rent Now + Freighter sign
    ↓
[Escrow Contract] Lock deposit (XLM)
    ↓
┌─ Suôn sẻ: Owner Confirm Return → 100% refund
├─ Hư hỏng: Owner Report Damage → Renter Accept → split funds
└─ Tranh chấp: Renter Dispute → Admin Resolve → split theo quyết định
```

**Trạng thái contract:** Active → Completed | DamageClaimed → DamageAccepted | Disputed → Resolved

**Speaker note:**  
"Ba luồng chính, tất cả đều có transaction hash trên Stellar testnet."

---

## Slide 5 — Tech & Why Stellar

### Architecture

| Layer | Stack |
|-------|--------|
| Contract | Rust · Soroban SDK v26 · escrow.wasm |
| Frontend | Next.js 16 · Freighter · stellar-sdk |
| Network | Stellar Testnet |

### Why Stellar?

- **Phí thấp, finality nhanh** — phù hợp thanh toán cọc nhỏ/lặp lại
- **Soroban** — escrow logic deterministic, auditable
- **Freighter** — onboarding ví nhẹ cho user VN/SEA
- **APAC focus** — use case tài chính thực (real-world access)

**Contract (Testnet):**  
`CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB`

**Speaker note:**  
"Em chọn Stellar vì phí rẻ và Soroban đủ mạnh cho escrow — không cần chain nặng như DeFi phức tạp."

---

## Slide 6 — Demo & Status

### Đã hoàn thành (MVP)

| Feature | Status |
|---------|--------|
| Deploy + initialize contract | ✅ Testnet |
| create_rental / complete_rental | ✅ |
| claim_damage / accept_damage | ✅ |
| raise_dispute / resolve_dispute | ✅ |
| Owner · Renter · Admin UI | ✅ |
| car_id on-chain | ✅ |

### Demo

- Video: [link YouTube/Loom sau khi quay]
- Repo: GitHub `stellar-hackathon`
- Explorer: [stellar.expert contract link]

**Speaker note:**  
"Đây là MVP chạy thật trên testnet — không phải mock UI."

---

## Slide 7 — Roadmap & Close

### Roadmap (post-hackathon)

1. **Mainnet + stablecoin (USDC)** cho cọc thực tế
2. **On-chain car listing** (metadata IPFS / Stellar DEX integration)
3. **Mobile-first** + thông báo push khi có claim/dispute
4. **Multi-sig admin** hoặc oracle cho tranh chấp

### Team

- **Quang Linh** — Full-stack · Soroban · Frontend

### Ask

- Feedback từ mentor Stellar
- Kết nối ecosystem APAC
- Grant pathway nếu mở rộng mainnet

**Thank you — StellarDrive**  
*Drive with Stellar Security*

**Speaker note:**  
"Cảm ơn mọi người. Em sẵn sàng demo live."

---

## Phụ lục — Q&A chuẩn bị sẵn

**Q: Sao không dùng app trung gian?**  
A: Escrow on-chain giảm counterparty risk; platform chỉ cần match, không giữ tiền.

**Q: Mock xe có phải fake không?**  
A: Listing off-chain là MVP; **trust layer (escrow) on-chain** là core đang demo.

**Q: Admin centralization?**  
A: Đúng — MVP dùng admin dispute; roadmap multi-sig / arbitration network.

**Q: Production ready?**  
A: Testnet MVP; cần audit + mainnet + KYC/compliance trước khi scale.
