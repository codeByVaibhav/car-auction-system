const db = require('../config/db');

const placeBid = ({ auctionId, dealerId, bidAmount, previousBid }) => {
  const createdAt = Date.now();
  return db.insert('bid', { auctionId, dealerId, bidAmount, previousBid, createdAt });
};

const getById = (id) => db.getById('bid', id);

const getHighestBid = (auctionId) => {
  const bids = db.filter('bid', (b) => b.auctionId === auctionId);
  if (!bids.length) return null;
  bids.sort((a, b) => (b.bidAmount - a.bidAmount) || (a.createdAt - b.createdAt));
  return bids[0];
};

const getHighestBidAmount = (auctionId) => {
  const max = db.max('bid', (b) => b.auctionId === auctionId, 'bidAmount');
  return max != null ? max : null;
};

module.exports = { placeBid, getById, getHighestBid, getHighestBidAmount };
