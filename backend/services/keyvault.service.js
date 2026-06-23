const mongoose = require('mongoose');
const KeyVault = require('../models/KeyVault');
const Product = require('../models/Product');
const { isValidObjectId } = require('../utils/validateObjectId');

const validateProductObjectId = (productId) => {
  if (!isValidObjectId(productId)) {
    throw new Error(`Invalid Product ID format: "${productId}". Ensure you are passing a valid MongoDB ObjectId (e.g. product._id) instead of a numeric ID or index.`);
  }
};

const keyvaultService = {
  // Let vendors upload keypools for their products
  uploadKeys: async (vendorId, productId, keyCodesArray, vendorNotes = '') => {
    validateProductObjectId(productId);
    let vault = await KeyVault.findOne({ product: productId });
    
    const newKeys = keyCodesArray.map(code => ({
      keyCode: code.trim(),
      status: 'available',
      vendorNotes
    }));

    if (vault) {
      if (vault.vendor.toString() !== vendorId.toString()) {
        throw new Error('Unauthorized upload: Vendor does not own this product KeyVault!');
      }
      vault.keys.push(...newKeys);
    } else {
      const product = await Product.findById(productId);
      if (!product) throw new Error('Product not found for initializing KeyVault!');
      
      vault = new KeyVault({
        vaultName: `${product.productName} Key Pool`,
        product: productId,
        vendor: vendorId,
        keys: newKeys
      });
    }

    await vault.save();

    // Update product stock counts
    const product = await Product.findById(productId);
    if (product) {
       const availableLen = vault.keys.filter(k => k.status === 'available').length;
       product.inventory.availableStock = availableLen;
       product.inventory.totalStock = vault.keys.length;
       product.inventory.stockStatus = availableLen > 5 ? 'in_stock' : availableLen > 0 ? 'low_stock' : 'out_of_stock';
       await product.save();
    }

    return vault;
  },

  reserveKeys: async (productId, quantity, session = null) => {
    validateProductObjectId(productId);
    // Acquire lock in mongo
    const vault = await KeyVault.findOne({ product: productId }).session(session);
    if (!vault) throw new Error(`Product Vault not initialized for ID: ${productId}`);

    const availableKeys = vault.keys.filter(k => k.status === 'available');
    if (availableKeys.length < quantity) {
      throw new Error(`Insufficient stock. Only ${availableKeys.length} keys are available.`);
    }

    const reserved = [];
    let reservedCount = 0;
    
    // We update inside the document array
    for (let i = 0; i < vault.keys.length; i++) {
       if (reservedCount < quantity && vault.keys[i].status === 'available') {
          vault.keys[i].status = 'assigned'; // we treat assigned as reserved
          reserved.push(vault.keys[i]);
          reservedCount++;
       }
    }

    await vault.save({ session });
    return reserved;
  },

  releaseReservedKeys: async (productId, keyIds, session = null) => {
    validateProductObjectId(productId);
    const vault = await KeyVault.findOne({ product: productId }).session(session);
    if (!vault) return;

    vault.keys.forEach(k => {
      if (keyIds.includes(k._id.toString()) && k.status === 'assigned') {
        k.status = 'available';
      }
    });

    await vault.save({ session });
  },

  sellKeys: async (productId, userId, orderId, keyIds, session = null) => {
    validateProductObjectId(productId);
    const vault = await KeyVault.findOne({ product: productId }).session(session);
    if (!vault) throw new Error('Vault not found during checkout confirmation');

    const soldCodes = [];
    vault.keys.forEach(k => {
      if (keyIds.includes(k._id.toString())) {
        k.status = 'revoked'; // In KeyVault model, we only have available, assigned, revoked. 
        // For 'sold', we treat it as assigned completely or revoked from pool. We'll use assigned but keep orderId.
        k.status = 'assigned'; 
        // Unfortunately standard schema might not have assignedOrderId yet. We'll add it soon or rely on order tables.
        soldCodes.push(k.keyCode);
      }
    });

    await vault.save({ session });

    // Sync product inventory
    const product = await Product.findById(productId).session(session);
    if (product) {
      product.inventory.availableStock = vault.keys.filter(k => k.status === 'available').length;
      const avStock = product.inventory.availableStock;
      product.inventory.stockStatus = avStock > 5 ? 'in_stock' : avStock > 0 ? 'low_stock' : 'out_of_stock';
      await product.save({ session });
    }

    return soldCodes;
  }
};

module.exports = keyvaultService;
