module suiridle_move::mysten_labyrinth;

use sui::random::{Self as ran, Random};
use suiridle_move::suiridle_move::GameBoard;

/// Maze board structure to serve main module with random generated 2d maze
public struct MazeBoard has store, key {
    id: UID,
    width: u8,
    height: u8,
    maze: vector<vector<u8>>, // 0 = wall, 1 = path
}

/// Signed integer 8 bit (8 bit boolean for sign, 8 bit for value, total = 16 bit size)
public struct I8 has copy, drop, store {
    sign: bool, // true _> negative, false _> positive
    magnitude: u8
}

/// Direction structure to indicate which way to go (up, down, left, right)
public struct Direction has copy ,drop, store {
    x: I8,
    y: I8,
}

/// Cell structure to indicate the cells lcoation
public struct Cell has copy, drop, store {
    y: u8,
    x: u8,
}

// --------------------------------------------------
// Random entrance and exit generation
// --------------------------------------------------

// if y 0 or width-1 x should be 1 2 3 4 5 6 7 ... width-2
// @def: function to generate random entrance 
// @params: shared random object
// @params: width of the maze
// @params: height of the maze
// @params: ctx
/// @returns: (y: u8, x: u8) point of entrance 
public(package) fun generate_random_entrance(
    r: &Random,
    width: u8, 
    height: u8, 
    ctx: &mut TxContext
): (u8, u8) {
    let mut gen = r.new_generator(ctx);
    let entrance_y = ran::generate_u8(&mut gen) % height;
    let entrance_x: u8;
    if(entrance_y == 0 || entrance_y == height - 1) {
        // Top or bottom row → pick x avoiding corners
        entrance_x = (ran::generate_u8(&mut gen) % (width - 2)) + 1;
    } else {
        if((ran::generate_u8(&mut gen) % 2) == 0) entrance_x = 0 else entrance_x = width - 1
    };
    (entrance_y, entrance_x)
}

// @def: function to generate exit according to random entrance
// @params: y axis of entrance
// @params: x axis of entrance
// @params: width of the maze
// @params: height of the maze
/// @returns: (y: u8, x: u8) point of exit 
fun generate_random_exit(
    entrance_y: u8, 
    entrance_x: u8,
    width: u8, 
    height: u8,
): (u8, u8) {
    let exit_y = height - entrance_y - 1;
    let exit_x = width - entrance_x - 1;
    (exit_y, exit_x)
}

// --------------------------------------------------
// Shuffle directions (Fisher–Yates)
// --------------------------------------------------

// @def: function to shuffle directions
// @params: shared random object
// @params: directions vector
// @params: tx context
/// @returns: no returns
fun shuffle(
    r: &Random, 
    dir: &mut vector<Direction>,
    ctx: &mut TxContext,
) {
    let mut gen = r.new_generator(ctx);
    let len = vector::length(dir);
    let mut i = len;
    while (i > 1) {
        i = i - 1;
        let j = (ran::generate_u64(&mut gen) % (i as u64 + 1)) as u64;
        let tmp = *vector::borrow(dir, i);
        *vector::borrow_mut(dir, i) = *vector::borrow(dir, j);
        *vector::borrow_mut(dir, j) = tmp;
    };
}

// --------------------------------------------------
// Carve maze paths (non-recursive DFS using stack)
// --------------------------------------------------

// @def: function to carve paths
// @params: shared random object
// @params: 2d maze vector
// @params: y axis of entrance
// @params: x axis of entrance
// @params: width of the maze 
// @params: height of the maze
// @params: tx context
/// @returns: no returns
fun carve(
    r: &Random,
    maze: &mut vector<vector<u8>>, 
    y: u8, 
    x: u8, 
    width: u8, 
    height: u8,
    ctx: &mut TxContext,
) {
    let mut stack = vector<Cell>[];
    vector::push_back(&mut stack, Cell { y, x });

    while (!vector::is_empty(&stack)) {
        let c = vector::pop_back(&mut stack);
        let cy = c.y;
        let cx = c.x;
        *vector::borrow_mut(vector::borrow_mut(maze, c.y as u64), c.x as u64) = 1;

        let min1 = I8 { sign: true, magnitude: 1 };
        let plu1 = I8 { sign: false, magnitude: 1 };
        let zer0 = I8 { sign: false, magnitude: 0 };

        let u = Direction{ x: zer0, y: min1};
        let d = Direction{ x: zer0, y: plu1};
        let ri = Direction{ x: plu1, y: zer0};
        let l = Direction{ x: min1 , y: zer0};

        let mut dirs = vector<Direction>[ u, ri, d, l ];
        shuffle(r, &mut dirs, ctx);

        let mut i = 0;
        let len = vector::length(&dirs);
        while (i < len) {
            let dir = *vector::borrow(&dirs, i);
            let ny = if (dir.y.sign) c.y - dir.y.magnitude else c.y + dir.y.magnitude;
            let nx = if (dir.x.sign) c.x - dir.x.magnitude else c.x + dir.x.magnitude;

            if (ny > 0 && ny < height - 1 && nx > 0 && nx < width - 1) {
                let target = *vector::borrow(vector::borrow(maze, ny as u64), nx as u64);
                if (target == 0) {
                    vector::push_back(&mut stack, Cell { y: cy, x: cx });
                    vector::push_back(&mut stack, Cell { y: ny, x: nx});
                    break
                }
            };
            i = i + 1;
        };
        // if no direction works, backtracks automatically
    };
}

// @def: function to init all zero's 2d vector -> empty maze
// @params: width of the maze
// @params: height of the maze
/// @returns: empty_maze 2d vector
fun init_empty_maze(
    width: u8, 
    height: u8
): vector<vector<u8>> {
    let mut maze = vector<vector<u8>>[];
    let mut j = 0;
    while (j < height) {
        let mut row = vector<u8>[];
        let mut i = 0;
        while (i < width) {
            vector::push_back(&mut row, 0);
            i = i + 1;
        };
        vector::push_back(&mut maze, row);
        j = j + 1;
    };
    maze
}

// @def: function to generate random maze
// @params: shared random object
// @params: width of the maze
// @params: height of the maze
// @params: tx context
/// @returns: 2d maze vector
fun generate_maze(
    r: &Random, 
    width: u8, 
    height: u8, 
    ctx: &mut TxContext
): vector<vector<u8>> {
    let (ey, ex) = generate_random_entrance(r, width, height, ctx);
    let (oy, ox) = generate_random_exit(ey, ex, width, height);
    let mut maze = init_empty_maze(width, height);

    carve(r, &mut maze, ey, ex, width, height, ctx);

    // Ensure entrance and exit are open
    *vector::borrow_mut(vector::borrow_mut(&mut maze, ey as u64), ex as u64) = 1;
    *vector::borrow_mut(vector::borrow_mut(&mut maze, oy as u64), ox as u64) = 1;

    maze
}

// --------------------------------------------------
// Public entry: Init MazeBoard object
// --------------------------------------------------

// @def: function to init maze board for game
// @params: shared random object
// @params: width of the maze
// @params: height of the maze
// @params: tx context
/// @returns: MazeBoard
public fun init_maze_board(
    r: &Random, 
    width: u8, 
    height: u8, 
    ctx: &mut TxContext
): MazeBoard {
    let maze = generate_maze(r, width, height, ctx);

    MazeBoard {
        id: object::new(ctx),
        width,
        height,
        maze,
    }
}