const auctionRepo = require('../repositories/auctionRepo');
const carRepo = require('../repositories/carRepo');
const bidRepo = require('../repositories/bidRepo');
const dealerRepo = require('../repositories/dealerRepo');
const HttpError = require('../utils/httpError');

function ensureTimeWindow(startTime, endTime) {
  if (endTime <= startTime) {
    throw new HttpError(400, 'endTime must be greater than startTime');
  }
}

async function createAuction({ carId, car, startingPrice, startTime, endTime }) {
  if (!carId && !car) {
    throw new HttpError(400, 'Provide either carId or car details');
  }
  ensureTimeWindow(startTime, endTime);

  let resolvedCarId = carId;
  if (!resolvedCarId) {
    const createdCar = carRepo.create(car.make, car.model, car.year);
    resolvedCarId = createdCar.id;
  }

  const auction = auctionRepo.create({ carId: resolvedCarId, startingPrice, startTime, endTime });
  return auction;
}

async function startAuction(auctionId) {
  const auction = auctionRepo.getById(auctionId);
  if (!auction) throw new HttpError(404, 'Auction not found');
  if (auction.status === 'STARTED') return auction;
  if (auction.status === 'ENDED') throw new HttpError(400, 'Auction already ended');
  const now = Date.now();
  if (now < auction.startTime) throw new HttpError(400, 'Cannot start before startTime');
  return auctionRepo.updateStatus(auctionId, 'STARTED');
}

async function placeBid({ auctionId, dealerId, dealer, bidAmount }) {
  const auction = auctionRepo.getById(auctionId);
  if (!auction) throw new HttpError(404, 'Auction not found');
  if (auction.status !== 'STARTED') throw new HttpError(400, 'Auction is not STARTED');
  const now = Date.now();
  if (now > auction.endTime) throw new HttpError(400, 'Auction already ended');

  let dId = dealerId;
  if (!dId) {
    if (!dealer || !dealer.name || !dealer.email) throw new HttpError(400, 'Dealer info missing');
    const existing = dealerRepo.getByEmail(dealer.email);
    if (existing) dId = existing.id; else dId = dealerRepo.create(dealer.name, dealer.email).id;
  }

  const highestSoFar = bidRepo.getHighestBidAmount(auctionId);
  const minAllowed = highestSoFar != null ? highestSoFar : auction.startingPrice;
  if (bidAmount <= minAllowed) {
    throw new HttpError(400, `Bid must be greater than ${minAllowed}`);
  }

  const bid = bidRepo.placeBid({ auctionId, dealerId: dId, bidAmount, previousBid: highestSoFar });
  return bid;
}

async function getWinnerBid(auctionId) {
  const auction = auctionRepo.getById(auctionId);
  if (!auction) throw new HttpError(404, 'Auction not found');
  const top = auctionRepo.getHighestBid(auctionId);
  if (!top) return { auctionId, highestBid: null, dealer: null };
  const dealer = dealerRepo.getById(top.dealerId);
  return { auctionId, highestBid: { id: top.id, amount: top.bidAmount, previousBid: top.previousBid, createdAt: top.createdAt }, dealer };
}

module.exports = { createAuction, startAuction, placeBid, getWinnerBid };
