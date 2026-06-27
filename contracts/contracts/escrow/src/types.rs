use soroban_sdk::{contracttype, Address};

/// Trạng thái vòng đời của một giao dịch thuê xe
#[contracttype]
#[derive(Clone, PartialEq)]
pub enum RentalStatus {
    Active,          // Đang thuê — tiền cọc đang bị khóa
    Completed,       // Hoàn thành suôn sẻ — 100% cọc trả về khách
    DamageClaimed,   // Chủ xe yêu cầu bồi thường hư hại
    DamageAccepted,  // Khách đồng ý bồi thường — tiền đã chia xong
    Disputed,        // Khách từ chối, đang chờ Admin can thiệp
    Resolved,        // Admin đã giải quyết tranh chấp
}

/// Thông tin một giao dịch thuê xe (lưu trong contract storage)
#[contracttype]
#[derive(Clone)]
pub struct RentalAgreement {
    pub rental_id: u64,
    pub car_id: u64,            // ID xe từ danh sách (frontend mockCars)
    pub renter: Address,        // Địa chỉ ví khách thuê
    pub owner: Address,         // Địa chỉ ví chủ xe
    pub token: Address,         // Token dùng để đặt cọc (USDC)
    pub deposit_amount: i128,   // Tổng số tiền cọc đang khóa
    pub damage_amount: i128,    // Số tiền bồi thường chủ xe yêu cầu
    pub status: RentalStatus,
}

/// Storage keys
#[contracttype]
pub enum DataKey {
    Admin,
    RentalCounter,
    Rental(u64),
}
