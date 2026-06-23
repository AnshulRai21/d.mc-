const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Wallet = require('../models/Wallet');
const admin = require('../config/firebase');
const walletService = require('./wallet.service');

const JWT_SECRET = process.env.JWT_SECRET || 'gaming_secret_key_8899_xyz';
const JWT_EXPIRE = process.env.JWT_EXPIRE || '30d';

const createWalletForUser = async (user) => {
  const isDevAdmin = user.role === 'admin' && process.env.NODE_ENV === 'development';
  if (isDevAdmin) {
    await walletService.initializeAdminWalletIfNeeded(user);
  } else {
    const walletId = `WAL-20260611-${Math.random().toString(36).substring(2,8).toUpperCase()}`;
    const newWallet = new Wallet({
      walletId,
      owner: user._id,
      ownerEmail: user.email,
      ownerName: `${user.firstName} ${user.lastName}`,
      ownerPhone: user.phone,
      balance: { currentBalance: 0, totalEarned: 0, totalSpent: 0, totalRefunded: 0 },
      currency: 'INR',
      status: 'active',
      transactions: []
    });
    const savedWallet = await newWallet.save();
    user.wallet = savedWallet._id;
    await user.save();
  }
};

const authService = {
  register: async (userData) => {
    let firstName = userData.firstName;
    let lastName = userData.lastName;
    if (userData.fullName) {
      const parts = userData.fullName.trim().split(/\s+/);
      firstName = parts[0];
      lastName = parts.slice(1).join(' ') || '.';
    }

    const emailToUse = userData.email ? userData.email.toLowerCase() : '';
    const existing = await User.findOne({ email: emailToUse });
    if (existing) {
      const token = jwt.sign({ id: existing._id, role: existing.role, email: existing.email }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
      const userObject = existing.toObject();
      delete userObject.password;
      return { token, user: userObject };
    }

    let assignedRole = 'user';
    if (emailToUse === 'raianshul8912@gmail.com') {
      const adminExists = await User.findOne({ role: 'admin' });
      if (!adminExists) {
        assignedRole = 'admin';
      }
    }

    const newUser = new User({
      firstName: firstName || 'User',
      lastName: lastName || 'New',
      email: emailToUse,
      phone: userData.phone || userData.mobileNumber || '0000000000',
      password: userData.password,
      role: assignedRole,
      status: 'active',
      profileImage: userData.profileImage || null
    });

    const saved = await newUser.save();
    await saved.generateReferralCode();
    await createWalletForUser(saved);

    const token = jwt.sign({ id: saved._id, role: saved.role, email: saved.email }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
    const userObject = saved.toObject();
    delete userObject.password;
    
    return { token, user: userObject };
  },

  login: async (emailOrPhone, password) => {
    const ident = emailOrPhone ? emailOrPhone.trim() : '';
    const user = await User.findOne({
      $or: [
        { email: ident.toLowerCase() },
        { phone: ident }
      ]
    }).select('+password');
    if (!user) {
      console.log(`LOGIN FAILED: User not found for ${ident}`);
      throw new Error('Invalid email, phone number or password!');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      console.log(`LOGIN FAILED: Password mismatch for ${ident}`);
      await user.incLoginAttempts();
      throw new Error('Invalid email or password!');
    }
    
    if (user.isAccountLocked()) throw new Error('User account is locked due to too many failed login attempts.');

    await user.resetLoginAttempts();
    user.lastLogin = new Date();
    await user.save();

    if (user.role === 'admin') {
      await walletService.initializeAdminWalletIfNeeded(user);
    }

    const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
    const userObject = user.toObject();
    delete userObject.password;
    
    return { token, user: userObject };
  },

  googleLogin: async (idToken) => {
    try {
      let email, name, picture;
      
      // Sandbox fallback if admin not fully initialized
      if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
         // Simply decode the jwt token without verification (ONLY FOR SANDBOX)
         const decoded = jwt.decode(idToken);
         email = decoded?.email;
         name = decoded?.name;
         picture = decoded?.picture;
      } else {
         const decodedToken = await admin.auth().verifyIdToken(idToken);
         email = decodedToken.email;
         name = decodedToken.name;
         picture = decodedToken.picture;
      }
      
      if (!email) throw new Error('Invalid Google Token');

      let user = await User.findOne({ email });
      if (!user) {
        let assignedRole = 'user';
        if (email === 'raianshul8912@gmail.com') {
          const adminExists = await User.findOne({ role: 'admin' });
          if (!adminExists) {
            assignedRole = 'admin';
          }
        }

        user = new User({
          firstName: name ? name.split(' ')[0] : 'Google',
          lastName: name ? name.split(' ')[1] || 'User' : 'User',
          email,
          phone: '0000000000',
          password: Math.random().toString(36).slice(-10), // Random robust password bypass
          role: assignedRole,
          status: 'active',
          isEmailVerified: true,
          profileImage: picture || null
        });
        user = await user.save();
        await user.generateReferralCode();
        await createWalletForUser(user);
      } else {
        user.lastLogin = new Date();
        await user.save();
      }

      if (user.role === 'admin') {
        await walletService.initializeAdminWalletIfNeeded(user);
      }

      const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, JWT_SECRET, { expiresIn: JWT_EXPIRE });
      const userObject = user.toObject();
      delete userObject.password;
      
      return { token, user: userObject };
    } catch (err) {
      throw new Error('Google Authentication Failed: ' + err.message);
    }
  },

  getUserByToken: async (token) => {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      return await User.findById(decoded.id).select('-password');
    } catch {
      return null;
    }
  }
};

module.exports = authService;
