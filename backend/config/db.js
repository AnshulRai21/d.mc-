const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const connectDB = async () => {
  let mongoURI = process.env.MONGO_URI;

  const connectInMemory = async () => {
    console.log('MongoDB: Booting in-memory MongoDB ReplicaSet...');
    mongoServer = await MongoMemoryServer.create({ replSet: { count: 1 }});
    const uri = mongoServer.getUri();
    console.log(`MongoDB: Sandbox URI: ${uri}`);
    await mongoose.connect(uri);
    console.log('MongoDB: Successfully connected to Sandbox.');
  };

  try {
    if (!mongoURI) {
      console.log('----------------------------------------------------');
      console.log('MongoDB: No MONGO_URI provided in environment variables.');
      await connectInMemory();
    } else {
      console.log('----------------------------------------------------');
      console.log('MongoDB: Connecting to External Data Cluster...');
      
      try {
        await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });
        console.log('MongoDB: Successfully connected to External Cluster.');
      } catch (externalErr) {
        console.error(`MongoDB: Failed to connect to External Cluster: ${externalErr.message}`);
        console.log('MongoDB: Falling back to in-memory Sandbox...');
        await connectInMemory();
      }
    }
    console.log('----------------------------------------------------');
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
  }
};

module.exports = connectDB;
