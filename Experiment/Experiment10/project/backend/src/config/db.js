const dns = require('node:dns');
const mongoose = require('mongoose');

/**
 * Connects the Express server to MongoDB (local or Atlas) using MONGO_URI from .env.
 */
async function connectDB() {
  const mongoUri = (process.env.MONGO_URI || '').trim();

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in backend/.env.');
  }

  if (mongoUri.includes('<db_password>') || mongoUri.includes('<password>')) {
    throw new Error(
      'MONGO_URI in backend/.env still contains the <db_password> placeholder. Replace it with your actual MongoDB Atlas database user password.'
    );
  }

  // Some local/campus DNS resolvers fail to resolve MongoDB Atlas SRV records.
  if (mongoUri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (err) {
      console.warn('Could not override DNS servers for Atlas SRV lookup:', err.message);
    }
  }

  const options = {
    serverSelectionTimeoutMS: 10000,
  };

  // Default to the "cogniplace" database if the URI doesn't specify one (common with Atlas URIs).
  const uriPath = mongoUri.replace(/^mongodb(?:\+srv)?:\/\/[^/]+/, '').split('?')[0];
  if (!uriPath || uriPath === '/') {
    options.dbName = 'cogniplace';
  }

  const conn = await mongoose.connect(mongoUri, options);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
