const db = require('../config/db');

const create = ({ carId, startingPrice, startTime, endTime }) => {
  return db.insert('auction', { carId, startingPrice, startTime, endTime, status: 'CREATED' });
};

const getById = (id) => db.getById('auction', id);

const updateStatus = (id, status) => db.update('auction', id, { status });

const getHighestBid = (auctionId) => {
  const bids = db.filter('bid', (b) => b.auctionId === auctionId);
  if (!bids.length) return null;
  bids.sort((a, b) => (b.bidAmount - a.bidAmount) || (a.createdAt - b.createdAt));
  return bids[0];
};

module.exports = { create, getById, updateStatus, getHighestBid };
