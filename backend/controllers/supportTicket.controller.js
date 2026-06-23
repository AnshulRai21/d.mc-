const SupportTicket = require('../models/SupportTicket');

const supportTicketController = {
  createTicket: async (req, res, next) => {
    try {
      const count = await SupportTicket.countDocuments();
      const nextId = count + 1;
      const ticketId = `TICKET-20260611-${String(nextId).padStart(5, '0')}`;
      const ticketNumber = `TKT-20260611${String(nextId).padStart(2, '0')}`;

      const newTicket = new SupportTicket({
        ticketId,
        ticketNumber,
        createdBy: req.user._id,
        creatorEmail: req.user.email,
        creatorName: `${req.user.firstName} ${req.user.lastName}`,
        creatorRole: req.user.role === 'vendor' ? 'vendor' : 'customer',
        subject: req.body.subject,
        description: req.body.description,
        category: req.body.category || 'general_inquiry',
        status: 'open',
        priority: req.body.priority || 'normal'
      });

      const saved = await newTicket.save();
      res.status(201).json({ success: true, ticket: saved });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  },

  getTickets: async (req, res, next) => {
    try {
      const query = req.user.role === 'admin' 
        ? {} 
        : { createdBy: req.user._id };
      const tickets = await SupportTicket.find(query).sort({ createdAt: -1 });
      res.status(200).json({ success: true, tickets });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  resolveTicket: async (req, res, next) => {
    try {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Only admins can resolve tickets.' });
      }
      
      const ticket = await SupportTicket.findById(req.params.id);
      if (!ticket) throw new Error('Ticket not found.');

      ticket.status = 'resolved';
      const saved = await ticket.save();
      res.status(200).json({ success: true, ticket: saved });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  }
};

module.exports = supportTicketController;
