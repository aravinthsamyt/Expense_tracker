import mongoose from 'mongoose';

/**
 * Optional MongoDB connection helper for the project owner.
 * It deliberately is not imported or called by the API startup path, so cloning
 * this repository cannot connect to anyone's database. Call it only after
 * supplying your own MONGODB_URI in server/.env.
 */
export async function connectMongo(uri = process.env.MONGODB_URI) {
  if (!uri || uri.includes('<your-') || uri.includes('replace-me')) {
    throw new Error('Set your own MONGODB_URI before enabling MongoDB.');
  }
  await mongoose.connect(uri);
  console.log('Connected to the configured MongoDB database.');
  return mongoose.connection;
}

export default mongoose;
