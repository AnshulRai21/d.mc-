require('dotenv').config();
const mongoose = require('mongoose');

async function checkDatabaseConnection() {
  console.log('--- Database Connection Diagnostic ---');
  
  const mongoURI = process.env.MONGO_URI;
  
  console.log('Environment Variables Check:');
  if (!mongoURI) {
    console.log('❌ MONGO_URI is NOT set in environment variables.');
    console.log('If you intended to use an external cluster, please provide it in .env');
    return false;
  } else {
    // Masking the password for security
    const maskedURI = mongoURI.replace(/:([^:@]+)@/, ':***@');
    console.log(`✅ MONGO_URI is set: ${maskedURI}`);
  }

  console.log('\nAttempting dry-run connection to external cluster...');
  try {
    // Attempt connection with a short timeout
    await mongoose.connect(mongoURI, { 
      serverSelectionTimeoutMS: 5000, // 5 seconds timeout
      connectTimeoutMS: 5000
    });
    
    console.log('✅ Successfully connected to external cluster!');
    
    // Test a simple command
    const adminDb = mongoose.connection.db.admin();
    const serverStatus = await adminDb.serverStatus();
    console.log(`MongoDB Version: ${serverStatus.version}`);
    
    await mongoose.disconnect();
    console.log('Connection closed cleanly.');
    return true;
  } catch (error) {
    console.error('❌ Failed to connect to the external cluster.');
    console.error('Detailed Error Information:');
    console.error(`- Name: ${error.name}`);
    console.error(`- Message: ${error.message}`);
    
    if (error.message.includes('bad auth')) {
      console.error('\nPossible Cause: Invalid username or password in MONGO_URI.');
    } else if (error.message.includes('queryTxt ETIMEOUT') || error.message.includes('ENOTFOUND')) {
      console.error('\nPossible Cause: DNS resolution failed. Check your cluster hostname.');
    } else if (error.message.includes('IP') || error.message.includes('ECONNREFUSED') || error.name === 'MongoServerSelectionError') {
      console.error('\nPossible Cause: IP Allowlist Restriction or Network Block.');
      console.error('Action Required: Log into MongoDB Atlas and ensure your current IP (or 0.0.0.0/0 to allow anywhere) is added to the Network Access IP Access List.');
    }
    
    return false;
  }
}

if (require.main === module) {
  checkDatabaseConnection()
    .then((success) => process.exit(success ? 0 : 1))
    .catch(() => process.exit(1));
}

module.exports = checkDatabaseConnection;
