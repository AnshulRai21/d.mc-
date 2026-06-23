const Product = require('../models/Product');
const User = require('../models/User');
const Review = require('../models/Review');
const KeyVault = require('../models/KeyVault');

const productService = {
  getAllProducts: async (filters = {}) => {
    let query = { isDeleted: false };
    
    // Customers should only see ACTIVE and OUT_OF_STOCK products
    if (!filters.isVendorView) {
       query.status = { $in: ['active', 'out_of_stock'] };
    }
    
    // Apply search/filter
    if (filters.search) {
      const qExp = new RegExp(filters.search, 'i');
      query.$or = [
        { productName: qExp },
        { brand: qExp },
        { tags: { $in: [qExp] } }
      ];
    }

    if (filters.category) {
      query.productType = filters.category;
    }

    if (filters.vendor) {
      query.vendor = filters.vendor;
    }

    return await Product.find(query).sort({ createdAt: -1 });
  },

  getProductById: async (id) => {
    const query = {
      $or: [
        { productId: id },
        { slug: id }
      ],
      isDeleted: false
    };
    
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      query.$or.push({ _id: id });
    }

    const product = await Product.findOne(query).populate('vendor', 'firstName lastName profileImage');
    if (!product) throw new Error('Product not found!');
    
    // Increment view
    await product.incrementViewCount();
    
    return product;
  },

  createProduct: async (vendorId, productData) => {
    const vendor = await User.findById(vendorId);
    if (!vendor) throw new Error('Vendor not found!');

    // Sku generator if not provided
    const sku = productData.sku || `SKU-${Math.random().toString(36).substring(2,7).toUpperCase()}`;
    const slugName = productData.slug || productData.productName.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');

    const cleanStatus = (productData.status || 'active').toLowerCase();
    const isStatusActive = (cleanStatus === 'active' || cleanStatus === 'out_of_stock');

    const newProduct = new Product({
      productName: productData.productName,
      shortDescription: productData.shortDescription || 'A digital gaming accessory key.',
      description: productData.description || '',
      productType: productData.productType || 'game_key',
      brand: productData.brand || 'Indie Game',
      tags: productData.tags || [],
      platforms: productData.platforms || ['PC', 'Steam'],
      region: productData.region || 'global',
      vendor: vendor._id,
      vendorName: `${vendor.firstName} ${vendor.lastName}`,
      sku: sku,
      slug: slugName,
      pricing: {
        basePrice: Number(productData.basePrice || 499),
        salePrice: productData.salePrice ? Number(productData.salePrice) : null,
        costPrice: productData.costPrice ? Number(productData.costPrice) : 0,
        isOnSale: !!productData.salePrice,
        currency: 'INR'
      },
      inventory: {
        stockType: 'digital',
        totalStock: Number(productData.stock || 5),
        availableStock: Number(productData.stock || 5),
        soldCount: 0,
        stockStatus: Number(productData.stock) <= 0 ? 'out_of_stock' : 'in_stock'
      },
      media: {
        mainImage: { url: productData.imageUrl || productData.mainImageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800' },
        images: [{ url: productData.imageUrl || productData.mainImageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800', isPrimary: true }],
        thumbnailUrl: productData.thumbnailUrl || productData.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800',
        bannerUrl: productData.bannerUrl || productData.imageUrl || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800',
        videoUrls: productData.videoUrl ? [productData.videoUrl] : []
      },
      status: cleanStatus,
      isActive: isStatusActive,
      audit: {
        createdBy: vendor._id
      }
    });

    const savedProduct = await newProduct.save();

    // Create a key vault explicitly with initial keys
    const vaultName = `${savedProduct.productName} Key Vault`;
    const initialStock = Number(productData.stock || 5);
    const newKeys = Array.from({ length: initialStock }, () => ({
      keyCode: `KEY-${savedProduct.sku}-${Math.random().toString(36).substring(2,6).toUpperCase()}-${Math.random().toString(36).substring(2,6).toUpperCase()}`,
      status: 'available'
    }));

    const vault = new KeyVault({
      vaultName: vaultName,
      product: savedProduct._id,
      vendor: vendor._id,
      keys: newKeys
    });
    
    await vault.save();

    return savedProduct;
  },

  updateProduct: async (productId, vendorId, isUserAdmin, productData) => {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found!');

    // Check ownership
    if (!isUserAdmin && product.vendor.toString() !== vendorId.toString()) {
      throw new Error('Unauthorized modification of product!');
    }

    if (productData.productName) {
      product.productName = productData.productName;
    }
    if (productData.shortDescription !== undefined) product.shortDescription = productData.shortDescription;
    if (productData.description !== undefined) product.description = productData.description;
    if (productData.productType) product.productType = productData.productType;
    if (productData.brand) product.brand = productData.brand;
    if (productData.tags) product.tags = productData.tags;
    if (productData.platforms) product.platforms = productData.platforms;
    if (productData.region) product.region = productData.region;
    if (productData.sku) product.sku = productData.sku.toUpperCase();
    if (productData.slug) product.slug = productData.slug.toLowerCase().trim();

    // Pricing
    if (productData.basePrice !== undefined) product.pricing.basePrice = Number(productData.basePrice);
    if (productData.salePrice !== undefined) {
      product.pricing.salePrice = productData.salePrice ? Number(productData.salePrice) : null;
      product.pricing.isOnSale = !!productData.salePrice;
    }
    if (productData.costPrice !== undefined) product.pricing.costPrice = Number(productData.costPrice);

    // Media
    if (productData.imageUrl || productData.mainImageUrl) {
      const url = productData.imageUrl || productData.mainImageUrl;
      product.media.mainImage = { url };
      product.media.images = [{ url, isPrimary: true }];
    }
    if (productData.thumbnailUrl) product.media.thumbnailUrl = productData.thumbnailUrl;
    if (productData.bannerUrl) product.media.bannerUrl = productData.bannerUrl;
    if (productData.videoUrl) product.media.videoUrls = [productData.videoUrl];

    // Status mapping
    if (productData.status) {
      const cleanStatus = productData.status.toLowerCase();
      product.status = cleanStatus;
      product.isActive = (cleanStatus === 'active' || cleanStatus === 'out_of_stock');
    }

    return await product.save();
  },

  deleteProduct: async (productId, vendorId, isUserAdmin) => {
    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found!');

    if (!isUserAdmin && product.vendor.toString() !== vendorId.toString()) {
      throw new Error('Unauthorized product deletion.');
    }

    product.isDeleted = true;
    return await product.save();
  },

  duplicateProduct: async (productId, vendorId, isUserAdmin) => {
    const original = await Product.findById(productId);
    if (!original) throw new Error('Original product not found!');

    if (!isUserAdmin && original.vendor.toString() !== vendorId.toString()) {
      throw new Error('Unauthorized product duplication.');
    }

    const cleanName = `${original.productName} (Copy)`;
    const newSku = `SKU-${Math.random().toString(36).substring(2,7).toUpperCase()}`;
    const newSlug = `${original.slug}-copy-${Math.random().toString(36).substring(2,5)}`;

    const duplicated = new Product({
      productName: cleanName,
      shortDescription: original.shortDescription,
      description: original.description,
      productType: original.productType,
      brand: original.brand,
      tags: original.tags,
      platforms: original.platforms,
      region: original.region,
      vendor: original.vendor,
      vendorName: original.vendorName,
      sku: newSku,
      slug: newSlug,
      pricing: {
        basePrice: original.pricing.basePrice,
        salePrice: original.pricing.salePrice,
        costPrice: original.pricing.costPrice || 0,
        isOnSale: original.pricing.isOnSale,
        currency: 'INR'
      },
      inventory: {
        stockType: 'digital',
        totalStock: 0,
        availableStock: 0,
        soldCount: 0,
        stockStatus: 'out_of_stock'
      },
      media: original.media,
      status: 'draft',
      isActive: false,
      audit: {
        createdBy: vendorId
      }
    });

    const saved = await duplicated.save();

    // Save key vault
    const vault = new KeyVault({
      vaultName: `${cleanName} Key Vault`,
      product: saved._id,
      vendor: original.vendor,
      keys: []
    });
    await vault.save();

    return saved;
  },

  addReview: async (productId, reviewerId, rating, title, comment) => {
    const reviewer = await User.findById(reviewerId);
    if (!reviewer) throw new Error('User not found!');

    const product = await Product.findById(productId);
    if (!product) throw new Error('Product not found!');

    const newReview = new Review({
      product: product._id,
      reviewer: reviewer._id,
      rating: Number(rating),
      title: title,
      comment: comment,
      status: 'approved'
    });
    await newReview.save();

    await product.updateRatings(Number(rating));

    return newReview;
  },

  getProductReviews: async (productId) => {
    const product = await Product.findOne({
       $or: [
         { productId },
         { slug: productId },
         { _id: productId.match(/^[0-9a-fA-F]{24}$/) ? productId : null }
       ].filter(Boolean)
    });
    if (!product) return [];
    
    return await Review.find({ product: product._id, status: 'approved' })
      .populate('reviewer', 'username firstName lastName profileImage')
      .sort({ createdAt: -1 });
  }
};

module.exports = productService;
