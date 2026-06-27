#![no_std]

mod types;
// mod test;

use soroban_sdk::{
    contract, contractimpl, symbol_short,
    token::Client as TokenClient,
    Address, Env, Vec, vec,
};
use types::{DataKey, RentalAgreement, RentalStatus};

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {
    // ─────────────────────────────────────────────
    // INITIALIZATION
    // ─────────────────────────────────────────────

    /// Khởi tạo contract, lưu địa chỉ admin. Chỉ gọi được 1 lần.
    pub fn initialize(env: Env, admin: Address) {
        if env.storage().instance().has(&DataKey::Admin) {
            panic!("already initialized");
        }
        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::RentalCounter, &0u64);
    }

    // ─────────────────────────────────────────────
    // RENTER ACTIONS
    // ─────────────────────────────────────────────

    /// Khách thuê gọi hàm này để khóa tiền cọc vào contract và bắt đầu giao dịch.
    pub fn create_rental(
        env: Env,
        renter: Address,
        owner: Address,
        token: Address,
        car_id: u64,
        deposit_amount: i128,
    ) -> u64 {
        renter.require_auth();

        if deposit_amount <= 0 {
            panic!("deposit must be positive");
        }
        if car_id == 0 {
            panic!("car_id must be positive");
        }

        // Chuyển tiền cọc từ renter → contract
        let contract_addr = env.current_contract_address();
        TokenClient::new(&env, &token).transfer(&renter, &contract_addr, &deposit_amount);

        // Lấy rental_id kế tiếp
        let rental_id: u64 = env
            .storage()
            .instance()
            .get(&DataKey::RentalCounter)
            .unwrap_or(0);
        let next_id = rental_id + 1;
        env.storage()
            .instance()
            .set(&DataKey::RentalCounter, &next_id);

        let agreement = RentalAgreement {
            rental_id: next_id,
            car_id,
            renter: renter.clone(),
            owner: owner.clone(),
            token,
            deposit_amount,
            damage_amount: 0,
            status: RentalStatus::Active,
        };

        env.storage()
            .persistent()
            .set(&DataKey::Rental(next_id), &agreement);

        env.events().publish(
            (symbol_short!("created"), symbol_short!("rental")),
            (next_id, car_id, renter, owner, deposit_amount),
        );

        next_id
    }

    /// Khách bấm "Đồng ý bồi thường" sau khi chủ xe claim damage.
    pub fn accept_damage(env: Env, renter: Address, rental_id: u64) {
        renter.require_auth();

        let mut agreement: RentalAgreement = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if agreement.renter != renter {
            panic!("caller is not the renter");
        }
        if agreement.status != RentalStatus::DamageClaimed {
            panic!("rental not in DamageClaimed status");
        }

        let contract_addr = env.current_contract_address();
        let token = TokenClient::new(&env, &agreement.token);

        // Chuyển tiền phạt cho chủ xe
        if agreement.damage_amount > 0 {
            token.transfer(&contract_addr, &agreement.owner, &agreement.damage_amount);
        }

        // Trả phần còn lại cho khách (nếu có)
        let refund = agreement.deposit_amount - agreement.damage_amount;
        if refund > 0 {
            token.transfer(&contract_addr, &agreement.renter, &refund);
        }

        agreement.status = RentalStatus::DamageAccepted;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &agreement);

        env.events().publish(
            (symbol_short!("damage"), symbol_short!("accepted")),
            (rental_id, agreement.damage_amount, refund),
        );
    }

    /// Khách từ chối bồi thường và tạo tranh chấp — Admin sẽ can thiệp.
    pub fn raise_dispute(env: Env, renter: Address, rental_id: u64) {
        renter.require_auth();

        let mut agreement: RentalAgreement = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if agreement.renter != renter {
            panic!("caller is not the renter");
        }
        if agreement.status != RentalStatus::DamageClaimed {
            panic!("rental not in DamageClaimed status");
        }

        agreement.status = RentalStatus::Disputed;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &agreement);

        env.events().publish(
            (symbol_short!("dispute"), symbol_short!("raised")),
            rental_id,
        );
    }

    // ─────────────────────────────────────────────
    // OWNER ACTIONS
    // ─────────────────────────────────────────────

    /// Chủ xe xác nhận đã nhận lại xe — trả 100% tiền cọc cho khách.
    pub fn complete_rental(env: Env, owner: Address, rental_id: u64) {
        owner.require_auth();

        let mut agreement: RentalAgreement = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if agreement.owner != owner {
            panic!("caller is not the owner");
        }
        if agreement.status != RentalStatus::Active {
            panic!("rental not in Active status");
        }

        let contract_addr = env.current_contract_address();
        TokenClient::new(&env, &agreement.token).transfer(
            &contract_addr,
            &agreement.renter,
            &agreement.deposit_amount,
        );

        agreement.status = RentalStatus::Completed;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &agreement);

        env.events().publish(
            (symbol_short!("rental"), symbol_short!("complete")),
            (rental_id, agreement.deposit_amount),
        );
    }

    /// Chủ xe yêu cầu bồi thường hư hại.
    pub fn claim_damage(env: Env, owner: Address, rental_id: u64, damage_amount: i128) {
        owner.require_auth();

        let mut agreement: RentalAgreement = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if agreement.owner != owner {
            panic!("caller is not the owner");
        }
        if agreement.status != RentalStatus::Active {
            panic!("rental not in Active status");
        }
        if damage_amount <= 0 || damage_amount > agreement.deposit_amount {
            panic!("invalid damage amount");
        }

        agreement.damage_amount = damage_amount;
        agreement.status = RentalStatus::DamageClaimed;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &agreement);

        env.events().publish(
            (symbol_short!("damage"), symbol_short!("claimed")),
            (rental_id, damage_amount),
        );
    }

    // ─────────────────────────────────────────────
    // ADMIN ACTIONS
    // ─────────────────────────────────────────────

    /// Admin can thiệp giải quyết tranh chấp và phân chia tiền cọc.
    pub fn resolve_dispute(
        env: Env,
        admin: Address,
        rental_id: u64,
        owner_amount: i128,
        renter_amount: i128,
    ) {
        admin.require_auth();

        let stored_admin: Address = env
            .storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("contract not initialized");
        if stored_admin != admin {
            panic!("caller is not the admin");
        }

        let mut agreement: RentalAgreement = env
            .storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found");

        if agreement.status != RentalStatus::Disputed {
            panic!("rental not in Disputed status");
        }
        if owner_amount + renter_amount != agreement.deposit_amount {
            panic!("amounts must sum to deposit");
        }

        let contract_addr = env.current_contract_address();
        let token = TokenClient::new(&env, &agreement.token);

        if owner_amount > 0 {
            token.transfer(&contract_addr, &agreement.owner, &owner_amount);
        }
        if renter_amount > 0 {
            token.transfer(&contract_addr, &agreement.renter, &renter_amount);
        }

        agreement.status = RentalStatus::Resolved;
        env.storage()
            .persistent()
            .set(&DataKey::Rental(rental_id), &agreement);

        env.events().publish(
            (symbol_short!("dispute"), symbol_short!("resolve")),
            (rental_id, owner_amount, renter_amount),
        );
    }

    // ─────────────────────────────────────────────
    // QUERY FUNCTIONS
    // ─────────────────────────────────────────────

    /// Lấy thông tin chi tiết một giao dịch thuê theo ID.
    pub fn get_rental(env: Env, rental_id: u64) -> RentalAgreement {
        env.storage()
            .persistent()
            .get(&DataKey::Rental(rental_id))
            .expect("rental not found")
    }

    /// Lấy tổng số lượng giao dịch đã tạo.
    pub fn get_rental_count(env: Env) -> u64 {
        env.storage()
            .instance()
            .get(&DataKey::RentalCounter)
            .unwrap_or(0)
    }

    /// Lấy địa chỉ admin.
    pub fn get_admin(env: Env) -> Address {
        env.storage()
            .instance()
            .get(&DataKey::Admin)
            .expect("not initialized")
    }

    /// Lấy danh sách tất cả giao dịch (dùng cho frontend — max 50 để tránh gas limit)
    pub fn get_all_rentals(env: Env) -> Vec<RentalAgreement> {
        let count: u64 = env
            .storage()
            .instance()
            .get(&DataKey::RentalCounter)
            .unwrap_or(0);

        let mut result = vec![&env];
        let start = if count > 50 { count - 50 } else { 0 };

        for i in (start + 1)..=count {
            if let Some(agreement) = env
                .storage()
                .persistent()
                .get::<DataKey, RentalAgreement>(&DataKey::Rental(i))
            {
                result.push_back(agreement);
            }
        }
        result
    }
}
