const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/db');

let token;

describe('Car Auction API', () => {
  beforeAll(async () => {
    const res = await request(app).post('/api/v1/auction/token').send({ username: 'Admin', password: 'Admin' });
    token = res.body.token;
  });

  afterAll(() => {
    db.close && db.close();
  });

  it('generates a token with correct credentials', async () => {
    const res = await request(app).post('/api/v1/auction/token').send({ username: 'Admin', password: 'Admin' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });

  it('creates an auction and returns it', async () => {
    const now = Date.now();
    const res = await request(app)
      .post('/api/v1/auction/createAuction')
      .set('Authorization', `Bearer ${token}`)
      .send({ car: { make: 'Toyota', model: 'Corolla', year: 2020 }, startingPrice: 1000, startTime: now - 1000, endTime: now + 60000 });
    expect(res.status).toBe(201);
    expect(res.body.auction).toBeTruthy();
    expect(res.body.auction.status).toBe('CREATED');
  });

  it('starts an auction, places bids and fetches winner', async () => {
    const now = Date.now();
    const create = await request(app)
      .post('/api/v1/auction/createAuction')
      .set('Authorization', `Bearer ${token}`)
      .send({ car: { make: 'Honda', model: 'Civic', year: 2019 }, startingPrice: 2000, startTime: now - 1000, endTime: now + 60000 });
    const auctionId = create.body.auction.id;

    const start = await request(app)
      .patch(`/api/v1/auction/status/${auctionId}`)
      .set('Authorization', `Bearer ${token}`)
      .send();
    expect(start.status).toBe(200);
    expect(start.body.auction.status).toBe('STARTED');

    const bid1 = await request(app)
      .post('/api/v1/auction/placeBids')
      .set('Authorization', `Bearer ${token}`)
      .send({ auctionId, dealer: { name: 'Dealer One', email: 'dealer1@example.com' }, bidAmount: 2100 });
    expect(bid1.status).toBe(201);

    const bid2 = await request(app)
      .post('/api/v1/auction/placeBids')
      .set('Authorization', `Bearer ${token}`)
      .send({ auctionId, dealer: { name: 'Dealer Two', email: 'dealer2@example.com' }, bidAmount: 2200 });
    expect(bid2.status).toBe(201);

    const winner = await request(app)
      .get(`/api/v1/auction/${auctionId}/winner-bid`)
      .set('Authorization', `Bearer ${token}`);
    expect(winner.status).toBe(200);
    expect(winner.body.highestBid.amount).toBe(2200);
    expect(winner.body.dealer.email).toBe('dealer2@example.com');
  });
});
