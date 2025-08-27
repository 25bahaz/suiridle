const { SuiClient, getFullnodeUrl } = require('@mysten/sui/client');
const { Ed25519Keypair } = require('@mysten/sui/keypairs/ed25519');
const { TransactionBlock } = require('@mysten/sui/transactions');

// Sui network configuration
const NETWORK = process.env.SUI_NETWORK || 'testnet';
const FULLNODE_URL = process.env.SUI_FULLNODE_URL || getFullnodeUrl(NETWORK);

// Initialize Sui client
const suiClient = new SuiClient({ url: FULLNODE_URL });

// Contract addresses (update these with your deployed contract addresses)
const CONTRACT_ADDRESSES = {
  suiridle_move: process.env.SUIRIDLE_CONTRACT_ADDRESS || '0x0',
  mysten_labyrinth: process.env.LABYRINTH_CONTRACT_ADDRESS || '0x0',
  suidoku: process.env.SUIDOKU_CONTRACT_ADDRESS || '0x0'
};

// Game types
const GAME_TYPES = {
  SUDOKU: 'Sudoku',
  MAZE: 'Maze'
};

// Initialize keypair (for admin operations)
let adminKeypair = null;
if (process.env.ADMIN_PRIVATE_KEY && process.env.ADMIN_PRIVATE_KEY !== 'your-admin-private-key-here') {
  try {
    adminKeypair = Ed25519Keypair.fromSecretKey(process.env.ADMIN_PRIVATE_KEY);
  } catch (error) {
    console.warn('Invalid admin private key provided:', error.message);
  }
}

// Helper function to create transaction block
const createTransactionBlock = () => {
  return new TransactionBlock();
};

// Helper function to get object details
const getObjectDetails = async (objectId) => {
  try {
    const object = await suiClient.getObject({
      id: objectId,
      options: { showContent: true, showDisplay: true }
    });
    return object;
  } catch (error) {
    console.error('Error getting object details:', error);
    throw error;
  }
};

// Helper function to get objects owned by address
const getOwnedObjects = async (address, options = {}) => {
  try {
    const objects = await suiClient.getOwnedObjects({
      owner: address,
      options: { showContent: true, showDisplay: true },
      ...options
    });
    return objects;
  } catch (error) {
    console.error('Error getting owned objects:', error);
    throw error;
  }
};

// Helper function to execute transaction
const executeTransaction = async (transactionBlock, keypair) => {
  try {
    const result = await suiClient.signAndExecuteTransactionBlock({
      signer: keypair,
      transactionBlock,
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true
      }
    });
    return result;
  } catch (error) {
    console.error('Error executing transaction:', error);
    throw error;
  }
};

// Helper function to dry run transaction
const dryRunTransaction = async (transactionBlock, keypair) => {
  try {
    const result = await suiClient.dryRunTransactionBlock({
      transactionBlock: await keypair.signTransactionBlock(transactionBlock),
      options: {
        showEffects: true,
        showObjectChanges: true,
        showEvents: true
      }
    });
    return result;
  } catch (error) {
    console.error('Error dry running transaction:', error);
    throw error;
  }
};

module.exports = {
  suiClient,
  CONTRACT_ADDRESSES,
  GAME_TYPES,
  adminKeypair,
  createTransactionBlock,
  getObjectDetails,
  getOwnedObjects,
  executeTransaction,
  dryRunTransaction,
  NETWORK,
  FULLNODE_URL
};
