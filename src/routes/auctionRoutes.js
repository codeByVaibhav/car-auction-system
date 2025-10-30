const express = require('express');
const { body, param } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const auctionService = require('../services/auctionService');

const router = express.Router();

// Create Auction
router.post(
  '/createAuction',
  auth,
  [
    body('carId').optional().isInt({ min: 1 }),
    body('car').optional().isObject(),
    body('car.make').optional().isString().notEmpty(),
    body('car.model').optional().isString().notEmpty(),
    body('car.year').optional().isInt({ min: 1886 }),
    body('startingPrice').isFloat({ gt: 0 }),
    body('startTime').isInt({ min: 0 }),
    body('endTime').isInt({ min: 0 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const auction = await auctionService.createAuction(req.body);
      res.status(201).json({ success: true, auction });
    } catch (e) {
      next(e);
    }
  }
);

// Start Auction
router.patch(
  '/status/:auctionId',
  auth,
  [param('auctionId').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const auction = await auctionService.startAuction(parseInt(req.params.auctionId, 10));
      res.json({ success: true, auction });
    } catch (e) {
      next(e);
    }
  }
);

// Place Bids
router.post(
  '/placeBids',
  auth,
  [
    body('auctionId').isInt({ min: 1 }),
    body('dealerId').optional().isInt({ min: 1 }),
    body('dealer').optional().isObject(),
    body('dealer.name').optional().isString().notEmpty(),
    body('dealer.email').optional().isEmail(),
    body('bidAmount').isFloat({ gt: 0 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const bid = await auctionService.placeBid(req.body);
      res.status(201).json({ success: true, bid });
    } catch (e) {
      next(e);
    }
  }
);

// Winner Bid
router.get(
  '/:auctionId/winner-bid',
  auth,
  [param('auctionId').isInt({ min: 1 })],
  validate,
  async (req, res, next) => {
    try {
      const data = await auctionService.getWinnerBid(parseInt(req.params.auctionId, 10));
      res.json({ success: true, ...data });
    } catch (e) {
      next(e);
    }
  }
);

module.exports = router;
