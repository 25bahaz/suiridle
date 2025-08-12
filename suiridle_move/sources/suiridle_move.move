module suiridle_move::suiridle_move;

use std::string::String;

public enum GameTypes has store{
    Sudoku,
    Maze
}

public struct GameBoard<Game: store, key> has key, store {
    id: UID,
    score: u64,
    game_type: String,
    finish_time: String,
    game_board: Game,
}

public fun init_game_board<Game: store, key>( ,ctx: &mut TxContext) {

}

public fun mint_game_board() {
    
}