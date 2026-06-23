const Address = require('../models/Address');

const addressService = {
  getAddresses: async (userId) => {
    return await Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });
  },

  getAddressById: async (userId, addressId) => {
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) throw new Error('Address not found');
    return address;
  },

  createAddress: async (userId, addressData) => {
    const count = await Address.countDocuments({ userId });
    // If it's the first address, make it default automatically
    const isDefault = count === 0 ? true : !!addressData.isDefault;

    const newAddress = new Address({
      userId,
      fullName: addressData.fullName,
      mobileNumber: addressData.mobileNumber,
      alternateMobileNumber: addressData.alternateMobileNumber,
      houseNumber: addressData.houseNumber,
      apartment: addressData.apartment,
      street: addressData.street,
      landmark: addressData.landmark,
      city: addressData.city,
      state: addressData.state,
      country: addressData.country || 'India',
      postalCode: addressData.postalCode,
      addressType: addressData.addressType || 'Home',
      isDefault,
    });

    return await newAddress.save();
  },

  updateAddress: async (userId, addressId, addressData) => {
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) throw new Error('Address not found');

    const fieldsToUpdate = [
      'fullName',
      'mobileNumber',
      'alternateMobileNumber',
      'houseNumber',
      'apartment',
      'street',
      'landmark',
      'city',
      'state',
      'country',
      'postalCode',
      'addressType',
    ];

    fieldsToUpdate.forEach((field) => {
      if (addressData[field] !== undefined) {
        address[field] = addressData[field];
      }
    });

    if (addressData.isDefault !== undefined) {
      address.isDefault = !!addressData.isDefault;
    }

    return await address.save();
  },

  deleteAddress: async (userId, addressId) => {
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) throw new Error('Address not found');

    const wasDefault = address.isDefault;
    await Address.deleteOne({ _id: addressId, userId });

    // If we deleted the default address, set another one as default if any exist
    if (wasDefault) {
      const remainingAddress = await Address.findOne({ userId });
      if (remainingAddress) {
        remainingAddress.isDefault = true;
        await remainingAddress.save();
      }
    }

    return { success: true, message: 'Address deleted successfully' };
  },

  setDefaultAddress: async (userId, addressId) => {
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) throw new Error('Address not found');

    address.isDefault = true;
    return await address.save();
  },
};

module.exports = addressService;
