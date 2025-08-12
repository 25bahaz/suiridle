module suiridle_move::mysten_labyrinth;

use sui::random as ran;
use suiridle_move::suiridle_move::GameBoard;
use std::u128;

public struct MazeBoard has store, key {
    id: UID,
    width: u8,
    height: u8,
    maze: vector<vector<u8>>, // 0 = wall, 1 = path
}

// if y 0 or width-1 x should be 1 2 3 4 5 6 7 ... width-2
fun generate_random_enterance(
    r: &ran::Random,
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
    r: &ran::Random,
    enterance_y: u8, 
    enterance_x: u8,
    width: u8, 
    height: u8, 
    ctx: &mut TxContext
): (u8, u8) {
    let exit_y = height - enterance_y - 1;
    let exit_x = width - enterance_x - 1;
    (exit_y, exit_x)

}

fun generate_maze(r: &ran::Random, width: u8, height: u8, ctx: &mut TxContext): vector<vector<u8>> {
    let (enterance_y, enterance_x) = generate_random_enterance(r, width, height, ctx);
    let (exit_y, exit_x) = generate_random_exit(r, enterance_y, enterance_x, width, height, ctx);
    
    let mut maze_upper_lower_edge = vector<u8>[];
    let mut maze_middle_rows = vector<u8>[];
    let mut i = 0;
    while(i < width) {
        vector::push_back(&mut maze_upper_lower_edge, 0);
        if(i == 0 || i == (width - 1)) {
            vector::push_back(&mut maze_middle_rows, 0)
        } else {
            vector::push_back(&mut maze_middle_rows, 1);
        };
        i = i + 1;
    };

    let mut maze = vector<vector<u8>>[];
    let mut j = 0;
    while(j < height) {
        if(j == 0 || i == (height  - 1)) {
            vector::push_back(&mut maze, maze_upper_lower_edge);
        } else  {
            vector::push_back(&mut maze, maze_middle_rows);
        };
        j = j + 1;
    };


    //** WRITE ROAD GENERATION ALGORITHM HERE **//

    (maze)
}

public fun init_maze_board(r: &ran::Random, width: u8, height: u8, ctx: &mut TxContext): MazeBoard {

    let maze = generate_maze(r, width, height, ctx);

    MazeBoard {
        id: object::new(ctx),
        width,
        height,
        maze,
    }
}