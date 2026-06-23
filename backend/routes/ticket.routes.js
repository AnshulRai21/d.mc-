const express = require('express');
const router = express.Router();
const supportTicketController = require('../controllers/supportTicket.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const { ticketLimiter } = require('../middlewares/rateLimit.middleware');

router.use(authMiddleware.verifyToken);

router.post('/', ticketLimiter, supportTicketController.createTicket);
router.get('/', supportTicketController.getTickets);
router.post('/:id/resolve', supportTicketController.resolveTicket);

module.exports = router;
