const admin = require('firebase-admin');

try {
  // If FIREBASE_SERVICE_ACCOUNT is provided via env
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('Firebase Admin Initialized successfully.');
  } else {
    // We stub or mock verification in local sandbox when no credentials exist
    console.log('Firebase Admin: Running without credentials (sandbox mock mode enabled for google verify)');
  }
} catch (error) {
  console.log('Firebase Admin Init Error:', error.message);
}

module.exports = admin;
