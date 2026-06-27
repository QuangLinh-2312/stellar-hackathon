# StellarDrive — Demo Video Script (~3 phút)

> Quay màn hình 1080p · Bật Freighter Testnet · Nói chậm rõ ràng  
> Có thể lồng tiếng Anh phụ đề cho judge quốc tế.

---

## Chuẩn bị trước khi quay

- [ ] Freighter: **Testnet**, ví renter có **≥ 6 XLM** (Friendbot)
- [ ] Ví owner = admin demo `GASOYDH5...` (hoặc ví thứ 2 nếu demo 2 wallet)
- [ ] `npm run dev` → http://localhost:3000 (hoặc URL Vercel nếu deploy)
- [ ] Tab sẵn: Stellar Expert explorer
- [ ] Tắt notification, zoom browser 100–110%

**Thứ tự quay gợi ý:** Happy path trước → cắt → Damage flow → cắt → Dispute (optional)

---

## Script (timestamp)

### 0:00 – 0:25 | Hook + Problem

**[Màn hình: trang chủ StellarDrive]**

> "Xin chào, đây là **StellarDrive** — giải pháp đặt cọc thuê xe trên **Stellar Soroban**.  
> Khi thuê xe peer-to-peer, khách sợ mất cọc, chủ xe sợ bị quỵt.  
> StellarDrive khóa tiền cọc vào **smart contract escrow** — minh bạch, tự động giải phóng khi trả xe."

---

### 0:25 – 0:45 | Solution overview

**[Scroll qua How it works + danh sách xe]**

> "User kết nối ví **Freighter**, chọn xe, bấm Rent Now.  
> Tiền cọc — demo dùng **XLM testnet** — bị khóa trong contract, không vào ví cá nhân chủ xe.  
> Có ba kết quả: hoàn cọc 100%, chia tiền khi hư hỏng, hoặc admin giải quyết tranh chấp."

---

### 0:45 – 1:35 | Happy path — Rent & Complete

**[Connect Wallet → chọn Honda Civic 4 XLM → Rent Now → approve Freighter]**

> "Tôi connect ví renter trên testnet và thuê Honda Civic — cọc **4 XLM**.  
> Freighter ký transaction… thành công."

**[Chuyển tab /renter — show rental Active]**

> "Dashboard renter hiện rental đang active, deposit locked on-chain."

**[Đổi sang ví owner HOẶC cùng ví nếu demo nhanh — giải thích: owner là địa chỉ trong listing]**

> "Chủ xe vào Owner Dashboard, bấm **Confirm Return**."

**[Owner confirm → refresh renter — Completed hoặc biến mất khỏi active]**

> "Contract tự trả 100% cọc cho renter. Transaction có thể verify trên Stellar Expert."

**[Optional: mở explorer show tx hash 3 giây]**

---

### 1:35 – 2:20 | Damage path

**[Rent xe khác HOẶC dùng rental mới — Owner → Report Damage]**

> "Trường hợp có hư hỏng: owner báo damage, ví dụ **1 XLM** từ cọc 4 XLM."

**[Renter dashboard → Accept & Settle]**

> "Renter xem claim và bấm Accept — contract chia tiền: phần phạt cho owner, phần còn lại cho renter.  
> Tất cả rule nằm trong contract Rust, không sửa được từ frontend."

---

### 2:20 – 2:45 | Dispute (optional — nếu còn thời gian)

**[Rent mới → owner claim → renter Dispute → admin wallet /admin → Resolve]**

> "Nếu renter không đồng ý, họ **Dispute**. Admin vào panel, nhập cách chia deposit — ví dụ 2 XLM owner, 2 XLM renter.  
> Đây là lớp trọng tài cho MVP."

*(Nếu hết thời gian, bỏ đoạn này — nói một câu: "Dispute flow cũng đã implement trên testnet.")*

---

### 2:45 – 3:00 | Why Stellar + Close

**[Màn hình architecture hoặc contract trên stellar.expert]**

> "StellarDrive chọn **Stellar** vì phí thấp, Soroban phù hợp escrow, Freighter dễ dùng ở APAC.  
> Đây là MVP testnet — roadmap mainnet với USDC và listing on-chain.  
> Cảm ơn — link GitHub và contract trong mô tả video. **StellarDrive — Drive with Stellar Security.**"

---

## Checklist sau khi quay

- [ ] Cắt phần chờ Freighter / loading
- [ ] Thêm title card đầu + end card (logo + GitHub)
- [ ] Phụ đề tiếng Anh (YouTube auto hoặc CapCut)
- [ ] Upload unlisted YouTube hoặc Loom
- [ ] Dán link vào form Rise In

---

## One-liner cho thumbnail / title video

**StellarDrive | APAC Stellar Hackathon — Car Rental Escrow on Soroban (Testnet Demo)**
