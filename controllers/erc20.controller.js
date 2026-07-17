const logger = require('../utils/logger');
const erc20Service = require('../services/erc20.service');

exports.getInfo = async (req, res, next) => {
  try {
    const info = await erc20Service.getTokenInfo();
    res.json({ success: true, data: info });
  } catch (err) {
    next(err);
  }
};

exports.getBalance = async (req, res, next) => {
  try {
    const addr = req.params.address;
    if (!addr) return res.status(400).json({ success: false, message: 'address required' });
    const balance = await erc20Service.balanceOf(addr);
    res.json({ success: true, data: { address: addr, balance } });
  } catch (err) {
    next(err);
  }
};

exports.postTransfer = async (req, res, next) => {
  try {
    const { to, amount } = req.body;
    if (!to || (typeof amount === 'undefined')) {
      return res.status(400).json({ success: false, message: 'to and amount are required' });
    }

    const txHash = await erc20Service.transfer(to, amount);
    res.json({ success: true, txHash });
  } catch (err) {
    next(err);
  }
};
