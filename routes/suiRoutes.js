const express = require('express');
const router = express.Router();
const { 
  suiClient, 
  CONTRACT_ADDRESSES, 
  GAME_TYPES, 
  createTransactionBlock,
  getObjectDetails,
  getOwnedObjects,
  executeTransaction,
  dryRunTransaction
} = require('../config/sui');

// Get network info
router.get('/network', async (req, res) => {
  try {
    const protocolConfig = await suiClient.getProtocolConfig();
    const latestCheckpoint = await suiClient.getLatestCheckpoint();
    
    res.json({
      success: true,
      data: {
        protocolConfig,
        latestCheckpoint,
        network: process.env.SUI_NETWORK || 'testnet'
      }
    });
  } catch (error) {
    console.error('Error getting network info:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get network information'
    });
  }
});

// Get contract addresses
router.get('/contracts', (req, res) => {
  res.json({
    success: true,
    data: CONTRACT_ADDRESSES
  });
});

// Get object details
router.get('/object/:objectId', async (req, res) => {
  try {
    const { objectId } = req.params;
    const object = await getObjectDetails(objectId);
    
    res.json({
      success: true,
      data: object
    });
  } catch (error) {
    console.error('Error getting object details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get object details'
    });
  }
});

// Get objects owned by address
router.get('/objects/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { limit = 50, cursor } = req.query;
    
    const objects = await getOwnedObjects(address, {
      limit: parseInt(limit),
      cursor
    });
    
    res.json({
      success: true,
      data: objects
    });
  } catch (error) {
    console.error('Error getting owned objects:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get owned objects'
    });
  }
});

// Get game boards for a user
router.get('/games/:address', async (req, res) => {
  try {
    const { address } = req.params;
    const { gameType } = req.query;
    
    const objects = await getOwnedObjects(address, {
      filter: {
        Package: CONTRACT_ADDRESSES.suiridle_move
      }
    });
    
    // Filter game boards by type if specified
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
    
    res.json({
      success: true,
      data: gameBoards
    });
  } catch (error) {
    console.error('Error getting game boards:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get game boards'
    });
  }
});

// Create new maze game
router.post('/maze/create', async (req, res) => {
  try {
    const { width = 9, height = 9, userAddress } = req.body;
    
    if (!userAddress) {
      return res.status(400).json({
        success: false,
        error: 'User address is required'
      });
    }
    
    const tx = createTransactionBlock();
    
    // Call the init_maze_board function
    tx.moveCall({
      target: `${CONTRACT_ADDRESSES.mysten_labyrinth}::mysten_labyrinth::init_maze_board`,
      arguments: [
        tx.object('0x6'), // Random object ID (you'll need to get this from the network)
        tx.pure(width),
        tx.pure(height)
      ]
    });
    
    // For now, return the transaction block for client-side signing
    // In a real implementation, you might want to handle signing server-side
    const txBytes = await tx.build({ client: suiClient });
    
    res.json({
      success: true,
      data: {
        transactionBlock: txBytes,
        message: 'Transaction created successfully. Sign and execute on the client side.'
      }
    });
  } catch (error) {
    console.error('Error creating maze game:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create maze game'
    });
  }
});

// Get maze board details
router.get('/maze/:objectId', async (req, res) => {
  try {
    const { objectId } = req.params;
    const object = await getObjectDetails(objectId);
    
    if (!object.data?.content?.type.includes('MazeBoard')) {
      return res.status(400).json({
        success: false,
        error: 'Object is not a maze board'
      });
    }
    
    const mazeData = object.data.content.fields;
    
    res.json({
      success: true,
      data: {
        id: objectId,
        width: mazeData.width,
        height: mazeData.height,
        maze: mazeData.maze
      }
    });
  } catch (error) {
    console.error('Error getting maze details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get maze details'
    });
  }
});

// Dry run transaction
router.post('/dry-run', async (req, res) => {
  try {
    const { transactionBlock, keypair } = req.body;
    
    if (!transactionBlock || !keypair) {
      return res.status(400).json({
        success: false,
        error: 'Transaction block and keypair are required'
      });
    }
    
    // This would need to be implemented based on how you handle keypairs
    // For security reasons, you might want to handle this differently
    const result = await dryRunTransaction(transactionBlock, keypair);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error dry running transaction:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to dry run transaction'
    });
  }
});

// Get transaction details
router.get('/transaction/:digest', async (req, res) => {
  try {
    const { digest } = req.params;
    const transaction = await suiClient.getTransactionBlock({
      digest,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true,
        showInput: true
      }
    });
    
    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Error getting transaction details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get transaction details'
    });
  }
});

module.exports = router;
