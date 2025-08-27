const express = require('express');
const router = express.Router();
const { 
  suiClient, 
  CONTRACT_ADDRESSES, 
  GAME_TYPES,
  getOwnedObjects,
  getObjectDetails
} = require('../config/sui');

// Get all available games
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      games: [
        {
          id: 'sudoku',
          name: 'Sudoku',
          description: 'Classic number puzzle game',
          type: GAME_TYPES.SUDOKU,
          contractAddress: CONTRACT_ADDRESSES.suidoku
        },
        {
          id: 'maze',
          name: 'Mysten Labyrinth',
          description: 'Navigate through procedurally generated mazes',
          type: GAME_TYPES.MAZE,
          contractAddress: CONTRACT_ADDRESSES.mysten_labyrinth
        }
      ]
    }
  });
});

// Get user's game statistics
router.get('/stats/:address', async (req, res) => {
  try {
    const { address } = req.params;
    
    const objects = await getOwnedObjects(address, {
      filter: {
        Package: CONTRACT_ADDRESSES.suiridle_move
      }
    });
    
    const gameBoards = objects.data.filter(obj => 
      obj.data?.content?.dataType === 'moveObject' &&
      obj.data.content.type.includes('GameBoard')
    );
    
    const stats = {
      totalGames: gameBoards.length,
      sudokuGames: 0,
      mazeGames: 0,
      totalScore: 0,
      averageScore: 0,
      completedGames: 0
    };
    
    gameBoards.forEach(board => {
      const content = board.data.content;
      const gameType = content.fields?.game_type;
      const score = parseInt(content.fields?.score || 0);
      const finishTime = content.fields?.finish_time;
      
      if (gameType === GAME_TYPES.SUDOKU) {
        stats.sudokuGames++;
      } else if (gameType === GAME_TYPES.MAZE) {
        stats.mazeGames++;
      }
      
      stats.totalScore += score;
      
      if (finishTime && finishTime !== '') {
        stats.completedGames++;
      }
    });
    
    stats.averageScore = stats.totalGames > 0 ? stats.totalScore / stats.totalGames : 0;
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error getting game stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get game statistics'
    });
  }
});

// Get user's game history
router.get('/history/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { gameType, limit = 20, cursor } = req.query;
    
    const objects = await getOwnedObjects(address, {
      filter: {
        Package: CONTRACT_ADDRESSES.suiridle_move
      },
      limit: parseInt(limit),
      cursor
    });
    
    let gameBoards = objects.data.filter(obj => 
      obj.data?.content?.dataType === 'moveObject' &&
      obj.data.content.type.includes('GameBoard')
    );
    
    if (gameType) {
      gameBoards = gameBoards.filter(board => {
        const content = board.data.content;
        return content.fields?.game_type === gameType;
      });
    }
    
    const history = gameBoards.map(board => {
      const content = board.data.content;
      return {
        id: board.data.objectId,
        gameType: content.fields?.game_type,
        score: parseInt(content.fields?.score || 0),
        finishTime: content.fields?.finish_time,
        createdAt: board.data.createdAt,
        isCompleted: content.fields?.finish_time && content.fields.finish_time !== ''
      };
    });
    
    res.json({
      success: true,
      data: {
        history,
        nextCursor: objects.nextCursor,
        hasNextPage: objects.hasNextPage
      }
    });
  } catch (error) {
    console.error('Error getting game history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get game history'
    });
  }
});

// Get leaderboard
router.get('/leaderboard', async (req, res) => {
  try {
    const { gameType, limit = 10 } = req.query;
    
    // This is a simplified implementation
    // In a real application, you might want to maintain a separate leaderboard table
    // or use Sui's event system to track scores
    
    res.json({
      success: true,
      data: {
        leaderboard: [],
        gameType: gameType || 'all',
        message: 'Leaderboard feature coming soon'
      }
    });
  } catch (error) {
    console.error('Error getting leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get leaderboard'
    });
  }
});

// Get game board by ID
router.get('/board/:objectId', async (req, res) => {
  try {
    const { objectId } = req.params;
    const object = await getObjectDetails(objectId);
    
    if (!object.data?.content?.dataType === 'moveObject') {
      return res.status(400).json({
        success: false,
        error: 'Object is not a game board'
      });
    }
    
    const content = object.data.content;
    const gameData = {
      id: objectId,
      gameType: content.fields?.game_type,
      score: parseInt(content.fields?.score || 0),
      finishTime: content.fields?.finish_time,
      gameBoard: content.fields?.game_board,
      owner: object.data.owner?.AddressOwner || object.data.owner?.ObjectOwner
    };
    
    res.json({
      success: true,
      data: gameData
    });
  } catch (error) {
    console.error('Error getting game board:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get game board'
    });
  }
});

// Submit game solution (for Sudoku)
router.post('/sudoku/solve', async (req, res) => {
  try {
    const { boardId, solution, userAddress } = req.body;
    
    if (!boardId || !solution || !userAddress) {
      return res.status(400).json({
        success: false,
        error: 'Board ID, solution, and user address are required'
      });
    }
    
    // Validate solution format
    if (!Array.isArray(solution) || solution.length !== 9) {
      return res.status(400).json({
        success: false,
        error: 'Invalid solution format'
      });
    }
    
    // Here you would typically:
    // 1. Validate the solution against the original puzzle
    // 2. Calculate the score based on completion time and accuracy
    // 3. Update the game board on the blockchain
    
    res.json({
      success: true,
      data: {
        message: 'Solution submitted successfully',
        score: 100, // Example score
        isCorrect: true
      }
    });
  } catch (error) {
    console.error('Error submitting solution:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit solution'
    });
  }
});

// Submit maze completion
router.post('/maze/complete', async (req, res) => {
  try {
    const { boardId, path, userAddress, completionTime } = req.body;
    
    if (!boardId || !path || !userAddress) {
      return res.status(400).json({
        success: false,
        error: 'Board ID, path, and user address are required'
      });
    }
    
    // Validate path format
    if (!Array.isArray(path)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid path format'
      });
    }
    
    // Here you would typically:
    // 1. Validate the path against the maze
    // 2. Calculate the score based on path length and completion time
    // 3. Update the game board on the blockchain
    
    res.json({
      success: true,
      data: {
        message: 'Maze completed successfully',
        score: 150, // Example score
        pathLength: path.length,
        completionTime: completionTime || Date.now()
      }
    });
  } catch (error) {
    console.error('Error completing maze:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to complete maze'
    });
  }
});

module.exports = router;
