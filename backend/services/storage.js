const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../data/db.json');

// Ensure parent director exists
const dir = path.dirname(DB_FILE);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

// Initial Seeding Data
const initialData = {
  users: [
    {
      _id: 'usr_customer_01',
      firstName: 'Alex',
      lastName: 'Gamer',
      email: 'customer@gaming.com',
      phone: '9876543210',
      password: '$2a$10$X87l996K22Z4nSOf4S1K7u2ZkE1gD9nFsmTbe2fPyUscKRE4pA1iG', // password123
      role: 'user',
      status: 'active',
      profileImage: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=120',
      rewards: {
        totalPoints: 1250,
        pointsEarned: 1500,
        pointsRedeemed: 250,
        membershipTier: 'silver'
      },
      referralCode: 'REF_ALEX99',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 'usr_vendor_01',
      firstName: 'Gamer',
      lastName: 'Vault',
      email: 'vendor@gaming.com',
      phone: '9998887776',
      password: '$2a$10$X87l996K22Z4nSOf4S1K7u2ZkE1gD9nFsmTbe2fPyUscKRE4pA1iG', // password123
      role: 'vendor',
      status: 'active',
      profileImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      kyc: {
        status: 'approved',
        aadharNumber: 'XXXX-XXXX-1234',
        panNumber: 'ABCDE1234F'
      },
      bankDetails: {
        accountHolderName: 'Gamer Vault Inc',
        accountNumber: 'XXXXXX5678',
        ifscCode: 'ICIC0000123',
        bankName: 'ICICI Bank',
        accountType: 'business'
      }
    },
    {
      _id: 'usr_admin_01',
      firstName: 'Sarah',
      lastName: 'System',
      email: 'admin@gaming.com',
      phone: '9123456789',
      password: '$2a$10$X87l996K22Z4nSOf4S1K7u2ZkE1gD9nFsmTbe2fPyUscKRE4pA1iG', // password123
      role: 'admin',
      status: 'active',
      profileImage: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ],
  products: [
    {
      _id: 'prd_01',
      productId: 'PRD-20260611-00001',
      productName: 'Cyberpunk 2077: Phantom Liberty',
      slug: 'cyberpunk-2077-phantom-liberty',
      shortDescription: 'Unleash dangerous espionage in Night City.',
      description: '<p>Phantom Liberty is a new spy-thriller adventure for Cyberpunk 2077. Enter the shadowy world of espionage and secret agents, and uncover the high-stakes truth.</p>',
      productType: 'game_key',
      brand: 'CD PROJEKT RED',
      tags: ['RPG', 'Sci-fi', 'Action', 'Open World'],
      platforms: ['PC', 'Steam'],
      region: 'global',
      vendor: 'usr_vendor_01',
      vendorName: 'Gamer Vault',
      sku: 'CP2077-PL-STEAM',
      pricing: {
        basePrice: 1799,
        salePrice: 1499,
        isOnSale: true,
        discountPercentage: 16.68,
        currency: 'INR'
      },
      inventory: {
        stockType: 'digital',
        totalStock: 50,
        availableStock: 12,
        soldCount: 38,
        stockStatus: 'in_stock'
      },
      media: {
        mainImage: { url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800' },
        images: [{ url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=800', isPrimary: true }]
      },
      ratings: { averageRating: 4.8, totalReviews: 24 },
      status: 'active',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'prd_02',
      productId: 'PRD-20260611-00002',
      productName: 'Elden Ring (Steam Key)',
      slug: 'elden-ring',
      shortDescription: 'Rise, Tarnished, and be guided by grace to brandish the power of the Elden Ring.',
      description: '<p>A majestic fantasy action-RPG set in a world created by Hidetaka Miyazaki and George R. R. Martin.</p>',
      productType: 'game_key',
      brand: 'FromSoftware',
      tags: ['Souls-like', 'Dark Fantasy', 'Action RPG', 'RPG'],
      platforms: ['PC', 'Steam'],
      region: 'global',
      vendor: 'usr_vendor_01',
      vendorName: 'Gamer Vault',
      sku: 'ELDEN-RING-STEAM',
      pricing: {
        basePrice: 2499,
        salePrice: null,
        isOnSale: false,
        discountPercentage: 0,
        currency: 'INR'
      },
      inventory: {
        stockType: 'digital',
        totalStock: 30,
        availableStock: 8,
        soldCount: 22,
        stockStatus: 'low_stock'
      },
      media: {
        mainImage: { url: 'https://images.unsplash.com/photo-1655821888788-6107699e173b?auto=format&fit=crop&q=80&w=800' },
        images: [{ url: 'https://images.unsplash.com/photo-1655821888788-6107699e173b?auto=format&fit=crop&q=80&w=800', isPrimary: true }]
      },
      ratings: { averageRating: 4.9, totalReviews: 45 },
      status: 'active',
      isActive: true,
      createdAt: new Date().toISOString()
    },
    {
      _id: 'prd_03',
      productId: 'PRD-20260611-00003',
      productName: 'Xbox Game Pass Ultimate (3 Months)',
      slug: 'xbox-game-pass-ultimate-3-months',
      shortDescription: 'Unlock over 100 high-quality Xbox console and PC games.',
      description: '<p>Get all the benefits of Xbox Live Gold, plus over 100 high-quality console and PC games.</p>',
      productType: 'subscription',
      brand: 'Microsoft',
      tags: ['Subscription', 'Xbox', 'PC', 'Pass'],
      platforms: ['Xbox', 'PC'],
      region: 'india',
      vendor: 'usr_vendor_01',
      vendorName: 'Gamer Vault',
      sku: 'XBOX-GPU-3M',
      pricing: {
        basePrice: 1599,
        salePrice: 1199,
        isOnSale: true,
        discountPercentage: 25,
        currency: 'INR'
      },
      inventory: {
        stockType: 'digital',
        totalStock: 100,
        availableStock: 45,
        soldCount: 55,
        stockStatus: 'in_stock'
      },
      media: {
        mainImage: { url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800' },
        images: [{ url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800', isPrimary: true }]
      },
      ratings: { averageRating: 4.6, totalReviews: 12 },
      status: 'active',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  ],
  wallets: [
    {
      _id: 'wlt_customer_01',
      walletId: 'WAL-20260611-000001-XYZ',
      owner: 'usr_customer_01',
      ownerEmail: 'customer@gaming.com',
      balance: {
        currentBalance: 5000,
        totalEarned: 7500,
        totalSpent: 2500,
        totalRefunded: 0
      },
      currency: 'INR',
      status: 'active',
      transactions: [
        {
          _id: 'txn_wlt_01',
          transactionId: 'TXN-001',
          type: 'credit',
          amount: 5000,
          description: 'Initial balance welcome credit',
          balanceBefore: 0,
          balanceAfter: 5000,
          status: 'completed',
          performedAt: new Date().toISOString()
        }
      ]
    },
    {
      _id: 'wlt_vendor_01',
      walletId: 'WAL-20260611-000002-ABC',
      owner: 'usr_vendor_01',
      ownerEmail: 'vendor@gaming.com',
      balance: {
        currentBalance: 12450,
        totalEarned: 15450,
        totalSpent: 3000,
        totalRefunded: 0
      },
      currency: 'INR',
      status: 'active',
      transactions: [
        {
          _id: 'txn_wlt_02',
          transactionId: 'TXN-002',
          type: 'credit',
          amount: 12450,
          description: 'Game sales commission payouts',
          balanceBefore: 0,
          balanceAfter: 12450,
          status: 'completed',
          performedAt: new Date().toISOString()
        }
      ]
    }
  ],
  keyVaults: [
    {
      _id: 'vault_prd_01',
      vaultName: 'Cyberpunk 2077 Key Pool',
      product: 'prd_01',
      vendor: 'usr_vendor_01',
      keys: [
        { _id: 'k_01', keyCode: 'CYBER-PHANTOM-A1B2-C3D4', status: 'available' },
        { _id: 'k_02', keyCode: 'CYBER-PHANTOM-E5F6-G7H8', status: 'available' },
        { _id: 'k_03', keyCode: 'CYBER-PHANTOM-I9J0-K1L2', status: 'available' }
      ]
    },
    {
      _id: 'vault_prd_02',
      vaultName: 'Elden Ring Key Pool',
      product: 'prd_02',
      vendor: 'usr_vendor_01',
      keys: [
        { _id: 'k_04', keyCode: 'ELDEN-SOULS-M3N4-O5P6', status: 'available' },
        { _id: 'k_05', keyCode: 'ELDEN-SOULS-Q7R8-S9T0', status: 'available' }
      ]
    }
  ],
  carts: [
    {
      _id: 'crt_customer_01',
      cartId: 'CRT-20260611-000001',
      user: 'usr_customer_01',
      userEmail: 'customer@gaming.com',
      items: [],
      summary: {
        itemCount: 0,
        uniqueItems: 0,
        subtotal: 0,
        totalDiscount: 0,
        totalTax: 0,
        total: 0,
        currency: 'INR'
      }
    }
  ],
  orders: [],
  wishlists: [
    {
      _id: 'wsh_customer_01',
      wishlistId: 'WSH-20260611-000002',
      user: 'usr_customer_01',
      userEmail: 'customer@gaming.com',
      items: []
    }
  ],
  reviews: [],
  conversations: [],
  messages: [],
  tickets: [
    {
      _id: 'tkt_01',
      ticketId: 'TICKET-20260611-00001',
      ticketNumber: 'TKT-2026061101',
      createdBy: 'usr_customer_01',
      creatorEmail: 'customer@gaming.com',
      creatorName: 'Alex Gamer',
      creatorRole: 'customer',
      subject: 'Key activation failed on horizon',
      description: 'I bought Horizon Forbidden West key and it showed invalid. Please help.',
      category: 'key_delivery_issue',
      status: 'open',
      priority: 'high',
      createdAt: new Date().toISOString()
    }
  ]
};

// Ensure JSON db exists or write initial
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf8');
}

// Helpers to read/write JSON file
function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read DB, resetting:', error);
    return initialData;
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Failed to write DB:', error);
  }
}

module.exports = {
  getCollection: (collectionName) => {
    const db = readDB();
    return db[collectionName] || [];
  },

  setCollection: (collectionName, newArray) => {
    const db = readDB();
    db[collectionName] = newArray;
    writeDB(db);
  },

  findOne: (collectionName, query) => {
    const arr = db.getCollection(collectionName);
    return arr.find(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  },

  save: (collectionName, item) => {
    const db = readDB();
    if (!db[collectionName]) db[collectionName] = [];
    
    if (!item._id) {
      item._id = collectionName.substring(0, 3) + '_' + Math.random().toString(36).substring(2, 11);
    }
    
    const index = db[collectionName].findIndex(x => x._id === item._id);
    if (index > -1) {
      db[collectionName][index] = { ...db[collectionName][index], ...item, updatedAt: new Date().toISOString() };
    } else {
      item.createdAt = item.createdAt || new Date().toISOString();
      item.updatedAt = new Date().toISOString();
      db[collectionName].push(item);
    }
    
    writeDB(db);
    return item;
  },

  delete: (collectionName, id) => {
    const db = readDB();
    if (!db[collectionName]) return false;
    const filter = db[collectionName].filter(x => x._id !== id);
    db[collectionName] = filter;
    writeDB(db);
    return true;
  }
};
const db = module.exports;
