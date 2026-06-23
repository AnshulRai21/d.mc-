const addressService = require('../services/address.service');

const addressController = {
  getAddresses: async (req, res) => {
    try {
      const userId = req.user.id;
      const addresses = await addressService.getAddresses(userId);
      res.status(200).json({ success: true, addresses });
    } catch (error) {
      console.error('Get addresses error:', error);
      res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
  },

  getAddressById: async (req, res) => {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;
      const address = await addressService.getAddressById(userId, addressId);
      res.status(200).json({ success: true, address });
    } catch (error) {
      console.error('Get address by id error:', error);
      res.status(error.message === 'Address not found' ? 404 : 500).json({
        success: false,
        message: error.message,
      });
    }
  },

  createAddress: async (req, res) => {
    try {
      const userId = req.user.id;
      const address = await addressService.createAddress(userId, req.body);
      res.status(201).json({ success: true, message: 'Address created successfully', address });
    } catch (error) {
      console.error('Create address error:', error);
      res.status(400).json({ success: false, message: error.message || 'Validation error' });
    }
  },

  updateAddress: async (req, res) => {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;
      const address = await addressService.updateAddress(userId, addressId, req.body);
      res.status(200).json({ success: true, message: 'Address updated successfully', address });
    } catch (error) {
      console.error('Update address error:', error);
      res.status(error.message === 'Address not found' ? 404 : 400).json({
        success: false,
        message: error.message,
      });
    }
  },

  deleteAddress: async (req, res) => {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;
      const result = await addressService.deleteAddress(userId, addressId);
      res.status(200).json({ success: true, message: result.message });
    } catch (error) {
      console.error('Delete address error:', error);
      res.status(error.message === 'Address not found' ? 404 : 500).json({
        success: false,
        message: error.message,
      });
    }
  },

  setDefaultAddress: async (req, res) => {
    try {
      const userId = req.user.id;
      const addressId = req.params.id;
      const address = await addressService.setDefaultAddress(userId, addressId);
      res.status(200).json({ success: true, message: 'Default address updated', address });
    } catch (error) {
      console.error('Set default address error:', error);
      res.status(error.message === 'Address not found' ? 404 : 500).json({
        success: false,
        message: error.message,
      });
    }
  },
};

module.exports = addressController;
