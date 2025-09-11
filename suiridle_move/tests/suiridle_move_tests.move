#[test_only]
module suiridle_move::suiridle_move_tests;

use suiridle_move::suiridle_move;
use suiridle_move::mysten_labyrinth as ml;
use sui::test_scenario;
use sui::random::{Self as ran, Random};

#[error]
const ERandNumbIs0: u64 = 0;
const ERandNumbIs1: u64 = 1;
const ERandNumbIs2: u64 = 2;
const ERandNumbIs3: u64 = 3;
const ERandNumbIs4: u64 = 4;


#[test]
fun test_generate_random_enterance() {
    let mut scenario = test_scenario::begin(@0x0);

    // Create the Random object for testing
    ran::create_for_testing(scenario.ctx());
    scenario.next_tx(@0x0);

    // Take the shared Random object
    let mut random_state = scenario.take_shared<Random>();

    // Now call your function, passing &random_state
    let (y, x) = ml::generate_random_enterance(&random_state, 5u8, 5u8, scenario.ctx());
    
    assert!(y != 0, ERandNumbIs0);
    assert!(y != 1, ERandNumbIs1);
    assert!(y != 2, ERandNumbIs2);
    assert!(y != 3, ERandNumbIs3);
    assert!(y != 4, ERandNumbIs4);

    test_scenario::return_shared(random_state);
    scenario.end();
}
