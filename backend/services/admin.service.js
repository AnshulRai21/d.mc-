const User = require('../models/User');
const Wallet = require('../models/Wallet');

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      console.log('No admin found. Creating default platform admin...');
      
      const adminEmail = 'raianshul8912@gmail.com';
      let adminUser = await User.findOne({ email: adminEmail });
      
      if (!adminUser) {
        // Create full user
        adminUser = new User({
          firstName: 'Anshul',
          lastName: 'Rai',
          email: adminEmail,
          phone: '0000000000',
          password: 'AdminPassword123!', // Provided a standard password for initial login
          role: 'admin',
          status: 'active',
          isEmailVerified: true
        });
        
        const saved = await adminUser.save();
        await saved.generateReferralCode();
        
        // Setup wallet
        const walletId = `WAL-ADMIN-${Math.random().toString(36).substring(2,8).toUpperCase()}`;
        const newWallet = new Wallet({
          walletId,
          owner: saved._id,
          ownerEmail: saved.email,
          ownerName: `${saved.firstName} ${saved.lastName}`,
          ownerPhone: saved.phone,
          balance: { currentBalance: 0, totalEarned: 0, totalSpent: 0, totalRefunded: 0 },
          currency: 'INR',
          status: 'active',
          transactions: []
        });
        const savedWallet = await newWallet.save();
        saved.wallet = savedWallet._id;
        await saved.save();
        
        console.log('Default platform admin created successfully.');
      } else {
        adminUser.role = 'admin';
        // Force update password if user exists to ensure login access
        adminUser.password = 'AdminPassword123!';
        await adminUser.save();
        console.log('Existing user found with admin email. Promoted to admin and password reset to AdminPassword123!.');
      }
    } else {
      console.log('Platform admin already exists.');
    }
  } catch (error) {
    console.error('Failed to seed default admin:', error.message);
  }
};

module.exports = seedAdmin;
