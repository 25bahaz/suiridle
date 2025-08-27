module suiridle_move::mysten_labyrinth;

use sui::random::{Self as ran, Random};
use suiridle_move::suiridle_move::GameBoard;
use std::u8;

public struct MazeBoard has store, key {
    id: UID,
    width: u8,
    height: u8,
    maze: vector<vector<u8>>, // 0 = wall, 1 = path
}

public struct I8 has copy, drop, store {
    sign: bool,
    magnitude: u8
}

public struct Direction has copy ,drop, store {
    x: I8,
    y: I8,
}

// if y 0 or width-1 x should be 1 2 3 4 5 6 7 ... width-2
fun generate_random_enterance(
    r: &Random,
    width: u8, 
    height: u8, 
    ctx: &mut TxContext
): (u8, u8) {
    let mut gen = r.new_generator(ctx);
    let enterance_y = ran::generate_u8(&mut gen) % height;
    let enterance_x: u8;
    if(enterance_y == 0 || enterance_y == height - 1) {
        // Top or bottom row → pick x avoiding corners
        enterance_x = (ran::generate_u8(&mut gen) % (width - 2)) + 1;
    } else {
        if((ran::generate_u8(&mut gen) % 2) == 0) enterance_x = 0 else enterance_x = width - 1
    };
    (enterance_y, enterance_x)
}

fun generate_random_exit(
    r: & Random,
    enterance_y: u8, 
    enterance_x: u8,
    width: u8, 
    height: u8,
): (u8, u8) {
    let exit_y = height - enterance_y - 1;
    let exit_x = width - enterance_x - 1;
    (exit_y, exit_x)

}

fun shuffle(r: &Random, dir: &mut vector<Direction>) {

}

fun carve(maze: &mut vector<vector<u8>>, y: u8, x: u8, width: u8, height: u8) {
    let current_cell = vector::borrow_mut(vector::borrow_mut(maze, y as u64), x as u64);
    *current_cell = 1;
    let min1 = I8 { sign: false, magnitude: 1};
    let plu1 = I8 {sign: true, magnitude: 1};
    let zer0 = I8 { sign: true, magnitude: 0};
    let u = Direction{x : zer0, y: min1};
    let d = Direction{x : zer0, y: plu1};
    let r = Direction{x : plu1, y: zer0};
    let l = Direction{x : min1 , y: zer0};
    let mut directions = vector<Direction>[ u, r, d, l ]; // Up, Right, Down, Left
    shuffle(&mut directions); 
}

fun generate_maze(r: &Random, width: u8, height: u8, ctx: &mut TxContext): vector<vector<u8>> {
    let (enterance_y, enterance_x) = generate_random_enterance(r, width, height, ctx);
    let (exit_y, exit_x) = generate_random_exit(r, enterance_y, enterance_x, width, height);
    
    let mut maze_row = vector<u8>[];
    let mut i = 0;
    while(i < width) {
        vector::push_back(&mut maze_row, 0);
        i = i + 1;
    };

    let mut maze = vector<vector<u8>>[];
    let mut j = 0;
    while(j < height) {
        vector::push_back(&mut maze, maze_row);
        j = j + 1;
    };

    carve()


    //** WRITE ROAD GENERATION ALGORITHM HERE **//

    (maze)
}

public fun init_maze_board(r: &Random, width: u8, height: u8, ctx: &mut TxContext): MazeBoard {

    let maze = generate_maze(r, width, height, ctx);

    MazeBoard {
        id: object::new(ctx),
        width,
        height,
        maze,
    }
}


#[test]
fun test_base_maze_generation() {


        let mut maze_upper_lower_edge = vector<u8>[];
    let mut maze_middle_rows = vector<u8>[];
    let mut i = 0;
    while(i < 9) {
        vector::push_back(&mut maze_upper_lower_edge, 0);
        if(i == 0 || i == (9 - 1)) {
            vector::push_back(&mut maze_middle_rows, 0)
        } else {
            vector::push_back(&mut maze_middle_rows, 1);
        };
        i = i + 1;
    };

    let mut maze = vector<vector<u8>>[];
    let mut j = 0;
    while(j < 9) {
        if(j == 0 || i == (9  - 1)) {
            vector::push_back(&mut maze, maze_upper_lower_edge);
        } else  {
            vector::push_back(&mut maze, maze_middle_rows);
        };
        j = j + 1;
    };

    let maze_row = vector::borrow(&maze, 1);
    let test_val = vector::borrow(maze_row, 4);


    assert!(test_val == 1);
}