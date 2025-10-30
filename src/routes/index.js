const express = require('express');
const authRoutes = require('./authRoutes');
const auctionRoutes = require('./auctionRoutes');

const router = express.Router();

router.use('/api/v1/auction', authRoutes);
router.use('/api/v1/auction', auctionRoutes);

module.exports = router;
