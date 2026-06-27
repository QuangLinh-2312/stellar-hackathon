# APAC Stellar Hackathon — Submission Pack

**Deadline:** 15 July 2026  
**Submit at:** https://www.risein.com/programs/apac-stellar-hackathon  
**Track:** Local Finance & Real-World Access

---

## 1. Copy-paste cho form Rise In

### Project name
```
StellarDrive
```

### Short description (≤ 280 ký tự — tiếng Anh cho form)
```
StellarDrive is a Soroban escrow dApp for peer-to-peer car rentals. Renters lock deposits in a smart contract; owners confirm returns or claim damages; disputes are resolved on-chain. Built with Rust/Soroban + Next.js + Freighter on Stellar Testnet.
```

### Short description (Tiếng Việt — nếu form cho phép)
```
StellarDrive — escrow thuê xe trên Soroban. Khách khóa cọc vào smart contract, chủ xe xác nhận trả xe hoặc báo hư hỏng, tranh chấp do admin giải quyết on-chain. Stack: Rust/Soroban + Next.js + Freighter (Testnet).
```

### Long description
```
Problem:
Peer-to-peer car rental in Vietnam and APAC suffers from deposit trust issues. Renters fear losing their deposit; owners fear damage without recourse. Centralized platforms charge fees and custody user funds.

Solution:
StellarDrive replaces informal deposits with a transparent Soroban escrow contract. Renters lock collateral (XLM on testnet demo; USDC on mainnet roadmap) via Freighter wallet. On successful return, the owner confirms and the contract refunds 100%. On damage, the owner claims a partial amount; the renter accepts or disputes. An admin resolves disputes with an on-chain split.

What we built:
- Rust/Soroban escrow contract (create_rental, complete_rental, claim_damage, accept_damage, raise_dispute, resolve_dispute)
- Deployed & initialized on Stellar Testnet
- Next.js frontend: Explore, Owner, Renter, Admin dashboards
- Freighter wallet integration, real transactions on testnet

Why Stellar:
Low fees and fast finality suit frequent deposit/release flows. Soroban provides deterministic escrow logic. Freighter enables lightweight wallet UX for APAC users.

Status:
Working MVP on testnet. Car listings are mock/off-chain for hackathon scope; the trust layer is fully on-chain.

Team:
Quang Linh — full-stack, Soroban contract + frontend.
```

### GitHub repository URL
```
https://github.com/QuangLinh-2312/stellar-hackathon
```
*(Cập nhật nếu repo khác — đảm bảo public trước khi nộp)*

### Demo video URL
```
[PASTE YouTube/Loom link after recording — see DEMO_VIDEO_SCRIPT.md]
```

### Live demo URL (optional)
```
http://localhost:3000
```
*(Khuyên deploy Vercel — xem mục 4 bên dưới)*

### Contract ID (Testnet)
```
CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB
```

### Explorer link
```
https://stellar.expert/explorer/testnet/contract/CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB
```

---

## 2. Checklist trước khi Submit

### Code & Demo
- [ ] `npm run build` pass
- [ ] Contract testnet deploy + initialize
- [ ] `.env.local` không commit (đã có trong `.gitignore`)
- [ ] README cập nhật contract ID đúng
- [ ] Quay video demo 2–3 phút (script: `DEMO_VIDEO_SCRIPT.md`)
- [ ] Pitch deck 7 slide (template: `PITCH_DECK.md`)

### GitHub
- [ ] Repo **public**
- [ ] README có screenshot/GIF (khuyên thêm 1 ảnh dashboard)
- [ ] License MIT (đã có badge README)

### Rise In form
- [ ] Chọn track **Local Finance & Real-World Access**
- [ ] Dán GitHub + video + mô tả
- [ ] Team member / email đúng

### Optional (điểm cộng)
- [ ] Deploy frontend lên Vercel
- [ ] Thêm 2–3 screenshot vào `docs/screenshots/`
- [ ] Post LinkedIn tag #Stellar #APACHackathon

---

## 3. Deploy frontend lên Vercel (5 phút)

```powershell
cd C:\Project\stellar-hackathon\frontend
npm run build
npx vercel
```

Environment variables trên Vercel (Settings → Environment):

```
NEXT_PUBLIC_CONTRACT_ID=CBK7MY6CPUQKB34TLDNDP53HAI5I6OMGVB643ZKAHBR2VWIK4HRH6ZEB
NEXT_PUBLIC_TOKEN_ADDRESS=CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC
NEXT_PUBLIC_ADMIN_ADDRESS=GASOYDH5B6ISMGEYRK5JNAC2WTADMTPP544SMP2XWHNHEKZGMW223KYV
NEXT_PUBLIC_CONTRACT_HAS_CAR_ID=true
```

Dán URL Vercel vào form thay `localhost`.

---

## 4. Elevator pitch 30 giây (học thuộc)

> "StellarDrive giải quyết tin cậy khi đặt cọc thuê xe. Thay vì chuyển tiền cho người lạ, khách khóa cọc vào smart contract Soroban trên Stellar. Trả xe — tự hoàn; hư hỏng — chia tiền theo rule; tranh chấp — admin on-chain. Em đã deploy testnet, có Freighter, full flow rent đến dispute. Track Local Finance vì đây là tài chính thực cho người dùng VN."

---

## 5. Tài liệu liên quan

| File | Mục đích |
|------|----------|
| [PITCH_DECK.md](./PITCH_DECK.md) | 7 slides + speaker notes |
| [DEMO_VIDEO_SCRIPT.md](./DEMO_VIDEO_SCRIPT.md) | Script quay video 3 phút |
| [../README.md](../README.md) | Hướng dẫn kỹ thuật |
