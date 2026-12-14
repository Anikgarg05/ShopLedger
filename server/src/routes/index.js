const router = require('express').Router();
const auth = require('../middleware/auth');
const authCtl = require('../controllers/authController');
const customers = require('../controllers/customerController');
const tx = require('../controllers/transactionController');
const dashboard = require('../controllers/dashboardController');

router.get('/health', (req, res) => res.json({ status: 'ok', app: 'ShopLedger' }));

router.post('/auth/register', authCtl.register);
router.post('/auth/login', authCtl.login);
router.get('/auth/me', auth, authCtl.me);

router.use(auth); // everything below requires login

router.get('/dashboard', dashboard.summary);

router.route('/customers').get(customers.list).post(customers.create);
router.route('/customers/:id').get(customers.get).put(customers.update).delete(customers.remove);
router.route('/customers/:customerId/transactions').get(tx.list).post(tx.create);
router.delete('/transactions/:id', tx.remove);

module.exports = router;
