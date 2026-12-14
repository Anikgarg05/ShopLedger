process.env.JWT_SECRET = 'test-secret';
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

beforeEach(async () => {
  await Promise.all(Object.values(mongoose.connection.collections).map((c) => c.deleteMany({})));
});

const register = async (email = 'a@shop.com') => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Asha', shopName: 'Asha Store', email, password: 'secret1' });
  return res.body.token;
};

const authed = (token) => ({ Authorization: `Bearer ${token}` });
const addCustomer = (token, name = 'Ravi') => request(app).post('/api/customers').set(authed(token)).send({ name, phone: '9876543210' });
const addTx = (token, id, type, amount) => request(app).post(`/api/customers/${id}/transactions`).set(authed(token)).send({ type, amount });

describe('auth', () => {
  it('registers, hides the password, and logs in', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'A@Shop.com', password: 'secret1' });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('a@shop.com');
    expect(JSON.stringify(res.body)).not.toContain('secret1');

    const login = await request(app).post('/api/auth/login').send({ email: 'a@shop.com', password: 'secret1' });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeTruthy();
  });

  it('rejects duplicates, weak input, and wrong passwords', async () => {
    await register();
    expect((await request(app).post('/api/auth/register').send({ name: 'B', email: 'a@shop.com', password: 'secret1' })).status).toBe(409);
    expect((await request(app).post('/api/auth/register').send({ name: 'B', email: 'bad', password: '1' })).status).toBe(400);
    expect((await request(app).post('/api/auth/login').send({ email: 'a@shop.com', password: 'wrong' })).status).toBe(401);
  });

  it('protects private routes', async () => {
    expect((await request(app).get('/api/customers')).status).toBe(401);
    expect((await request(app).get('/api/customers').set(authed('garbage'))).status).toBe(401);
  });
});

describe('customers', () => {
  it('creates, validates, searches, updates and deletes', async () => {
    const t = await register();
    expect((await request(app).post('/api/customers').set(authed(t)).send({ name: '' })).status).toBe(400);
    const { body: c } = await addCustomer(t);
    await addCustomer(t, 'Meena');
    expect((await request(app).get('/api/customers?search=mee').set(authed(t))).body).toHaveLength(1);
    expect((await request(app).put(`/api/customers/${c._id}`).set(authed(t)).send({ name: 'Ravi K' })).body.name).toBe('Ravi K');
    await addTx(t, c._id, 'credit', 100);
    expect((await request(app).delete(`/api/customers/${c._id}`).set(authed(t))).status).toBe(204);
    expect((await request(app).get(`/api/customers/${c._id}`).set(authed(t))).status).toBe(404);
    expect(await mongoose.model('Transaction').countDocuments()).toBe(0);
  });

  it("never exposes another shopkeeper's data", async () => {
    const t1 = await register('a@shop.com');
    const t2 = await register('b@shop.com');
    const { body: c } = await addCustomer(t1);
    expect((await request(app).get(`/api/customers/${c._id}`).set(authed(t2))).status).toBe(404);
    expect((await request(app).get('/api/customers').set(authed(t2))).body).toHaveLength(0);
    expect((await addTx(t2, c._id, 'credit', 50)).status).toBe(404);
  });
});

describe('transactions and balances', () => {
  it('calculates the outstanding balance and filters by status', async () => {
    const t = await register();
    const { body: c } = await addCustomer(t);
    await addTx(t, c._id, 'credit', 500);
    await addTx(t, c._id, 'debit', 120.5);

    const detail = await request(app).get(`/api/customers/${c._id}`).set(authed(t));
    expect(detail.body.balance).toBe(379.5);
    expect((await request(app).get('/api/customers?status=owing').set(authed(t))).body).toHaveLength(1);
    expect((await request(app).get('/api/customers?status=settled').set(authed(t))).body).toHaveLength(0);
  });

  it('rejects invalid amounts and overpayment', async () => {
    const t = await register();
    const { body: c } = await addCustomer(t);
    await addTx(t, c._id, 'credit', 100);
    expect((await addTx(t, c._id, 'credit', -5)).status).toBe(400);
    expect((await addTx(t, c._id, 'bogus', 5)).status).toBe(400);
    expect((await addTx(t, c._id, 'debit', 150)).status).toBe(400);
  });

  it('blocks deleting a credit that payments depend on', async () => {
    const t = await register();
    const { body: c } = await addCustomer(t);
    const { body: credit } = await addTx(t, c._id, 'credit', 100);
    await addTx(t, c._id, 'debit', 60);
    expect((await request(app).delete(`/api/transactions/${credit._id}`).set(authed(t))).status).toBe(400);
  });
});

describe('dashboard', () => {
  it('summarises outstanding balance, monthly series and top debtors', async () => {
    const t = await register();
    const { body: a } = await addCustomer(t, 'Ravi');
    const { body: b } = await addCustomer(t, 'Meena');
    await addTx(t, a._id, 'credit', 300);
    await addTx(t, b._id, 'credit', 100);
    await addTx(t, b._id, 'debit', 100);

    const { body } = await request(app).get('/api/dashboard').set(authed(t));
    expect(body.customerCount).toBe(2);
    expect(body.totalOutstanding).toBe(300);
    expect(body.customersOwing).toBe(1);
    expect(body.topDebtors[0]).toMatchObject({ name: 'Ravi', balance: 300 });
    expect(body.monthly).toHaveLength(6);
    expect(body.thisMonth).toMatchObject({ credit: 400, debit: 100 });
  });
});

it('returns JSON 404 and 400 for unknown routes and bad ids', async () => {
  const t = await register();
  expect((await request(app).get('/api/nope').set(authed(t))).status).toBe(404);
  expect((await request(app).get('/api/customers/123').set(authed(t))).status).toBe(400);
});