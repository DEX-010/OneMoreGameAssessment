const { Router } = require('express');
const controller = require('../controllers/erc20.controller');

const router = Router();

// Public token metadata
router.get('/info', controller.getInfo);

// Get token balance for a given address
router.get('/balance/:address', controller.getBalance);

// Server-side transfer (requires server PRIVATE_KEY in env)
router.post('/transfer', controller.postTransfer);

module.exports = router;
