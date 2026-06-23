const authService = require('../services/auth.service');

const authController = {
  register: async (req, res, next) => {
    try {
      const result = await authService.register(req.body);
      res.status(201).json({ success: true, ...result });
    } catch (error) {
      console.error('Register error:', error);
      res.status(400).json({ success: false, message: error.message });
    }
  },

  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      console.error('Login error:', error);
      res.status(401).json({ success: false, message: error.message });
    }
  },

  googleLogin: async (req, res, next) => {
    try {
      const { idToken } = req.body;
      if (!idToken) return res.status(400).json({ success: false, message: 'Google ID Token is required' });
      const result = await authService.googleLogin(idToken);
      res.status(200).json({ success: true, ...result });
    } catch (error) {
      res.status(401).json({ success: false, message: error.message });
    }
  },

  getProfile: async (req, res, next) => {
    try {
      res.status(200).json({ success: true, user: req.user });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = authController;
