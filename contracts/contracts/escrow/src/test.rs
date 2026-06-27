#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::{Address as _, AuthorizedFunction, AuthorizedInvocation},
    Address, Env, IntoVal,
};

// Mock token için soroban token contract
mod token {
    soroban_sdk::contractimport!(
        file = "../../target/wasm32v1-none/release/soroban_token_contract.wasm"
    );
}

fn create_token_contract<'a>(
    env: &Env,
    admin: &Address,
) -> (token::Client<'a>, token::StellarAssetClient<'a>) {
    let contract_address = env.register_stellar_asset_contract_v2(admin.clone());
    (
        token::Client::new(env, &contract_address.address()),
        token::StellarAssetClient::new(env, &contract_address.address()),
    )
}

struct EscrowTest<'a> {
    env: Env,
    admin: Address,
    owner: Address,
    renter: Address,
    token: token::Client<'a>,
    escrow: EscrowContractClient<'a>,
}

impl<'a> EscrowTest<'a> {
    fn setup() -> Self {
        let env = Env::default();
        env.mock_all_auths();

        let admin = Address::generate(&env);
        let owner = Address::generate(&env);
        let renter = Address::generate(&env);

        let (token, token_admin) = create_token_contract(&env, &admin);

        // Mint token cho renter để đặt cọc
        token_admin.mint(&renter, &1000);

        let escrow_contract_id = env.register(EscrowContract, ());
        let escrow = EscrowContractClient::new(&env, &escrow_contract_id);
        escrow.initialize(&admin);

        EscrowTest {
            env,
            admin,
            owner,
            renter,
            token,
            escrow,
        }
    }
}

#[test]
fn test_initialize() {
    let test = EscrowTest::setup();
    let admin = test.escrow.get_admin();
    assert_eq!(admin, test.admin);
}

#[test]
#[should_panic(expected = "already initialized")]
fn test_initialize_twice_panics() {
    let test = EscrowTest::setup();
    test.escrow.initialize(&test.admin);
}

#[test]
fn test_create_rental() {
    let test = EscrowTest::setup();
    let deposit = 100_i128;

    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &deposit,
    );

    assert_eq!(rental_id, 1);
    assert_eq!(test.escrow.get_rental_count(), 1);

    // Verify tiền đã bị khóa (renter bị trừ)
    assert_eq!(test.token.balance(&test.renter), 900);
    assert_eq!(test.token.balance(&test.escrow.address), 100);

    let agreement = test.escrow.get_rental(&rental_id);
    assert_eq!(agreement.deposit_amount, deposit);
    assert_eq!(agreement.car_id, 1);
    assert_eq!(agreement.damage_amount, 0);
    matches!(agreement.status, RentalStatus::Active);
}

#[test]
fn test_complete_rental_happy_path() {
    let test = EscrowTest::setup();
    let deposit = 100_i128;

    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &deposit,
    );

    // Chủ xe xác nhận trả xe — trả toàn bộ cọc
    test.escrow.complete_rental(&test.owner, &rental_id);

    assert_eq!(test.token.balance(&test.renter), 1000); // Lấy lại 100% cọc
    assert_eq!(test.token.balance(&test.escrow.address), 0);

    let agreement = test.escrow.get_rental(&rental_id);
    matches!(agreement.status, RentalStatus::Completed);
}

#[test]
fn test_claim_and_accept_damage() {
    let test = EscrowTest::setup();
    let deposit = 100_i128;
    let damage = 30_i128;

    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &deposit,
    );

    // Chủ xe claim 30 USDC bồi thường
    test.escrow.claim_damage(&test.owner, &rental_id, &damage);
    let agreement = test.escrow.get_rental(&rental_id);
    matches!(agreement.status, RentalStatus::DamageClaimed);
    assert_eq!(agreement.damage_amount, damage);

    // Khách chấp nhận
    test.escrow.accept_damage(&test.renter, &rental_id);

    assert_eq!(test.token.balance(&test.owner), 30);  // Chủ nhận 30
    assert_eq!(test.token.balance(&test.renter), 970); // 900 ban đầu + 70 hoàn lại = 970
    assert_eq!(test.token.balance(&test.escrow.address), 0);

    let agreement = test.escrow.get_rental(&rental_id);
    matches!(agreement.status, RentalStatus::DamageAccepted);
}

#[test]
fn test_dispute_and_admin_resolve() {
    let test = EscrowTest::setup();
    let deposit = 100_i128;

    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &deposit,
    );

    test.escrow.claim_damage(&test.owner, &rental_id, &50);
    test.escrow.raise_dispute(&test.renter, &rental_id);

    let agreement = test.escrow.get_rental(&rental_id);
    matches!(agreement.status, RentalStatus::Disputed);

    // Admin chia: 40 cho chủ, 60 cho khách
    test.escrow.resolve_dispute(&test.admin, &rental_id, &40, &60);

    assert_eq!(test.token.balance(&test.owner), 40);
    assert_eq!(test.token.balance(&test.renter), 960); // 900 + 60
    assert_eq!(test.token.balance(&test.escrow.address), 0);

    let agreement = test.escrow.get_rental(&rental_id);
    matches!(agreement.status, RentalStatus::Resolved);
}

#[test]
#[should_panic(expected = "rental not in Active status")]
fn test_complete_already_completed_panics() {
    let test = EscrowTest::setup();
    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &100,
    );
    test.escrow.complete_rental(&test.owner, &rental_id);
    test.escrow.complete_rental(&test.owner, &rental_id); // Lần 2 phải panic
}

#[test]
#[should_panic(expected = "invalid damage amount")]
fn test_damage_exceeds_deposit_panics() {
    let test = EscrowTest::setup();
    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &100,
    );
    test.escrow.claim_damage(&test.owner, &rental_id, &150); // 150 > 100 cọc
}

#[test]
#[should_panic(expected = "caller is not the owner")]
fn test_unauthorized_complete_panics() {
    let test = EscrowTest::setup();
    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &100,
    );
    // Renter cố gọi complete_rental — phải panic
    test.escrow.complete_rental(&test.renter, &rental_id);
}

#[test]
#[should_panic(expected = "amounts must sum to deposit")]
fn test_resolve_wrong_amounts_panics() {
    let test = EscrowTest::setup();
    let rental_id = test.escrow.create_rental(
        &test.renter,
        &test.owner,
        &test.token.address,
        &1,
        &100,
    );
    test.escrow.claim_damage(&test.owner, &rental_id, &50);
    test.escrow.raise_dispute(&test.renter, &rental_id);
    // 40 + 70 = 110 != 100 deposit → panic
    test.escrow.resolve_dispute(&test.admin, &rental_id, &40, &70);
}
