const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

router.post('/register', userController.register);
router.get('/', userController.list);
router.post('/unsubscribe', userController.unsubscribe);
router.post('/trigger-now', userController.triggerNow);

module.exports = router;
