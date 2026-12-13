import mongoose from 'mongoose';

export async function connectMongo(uri = process.env.MONGODB_URI) {
  if (!uri || /<[^>]+>/.test(uri) || /replace-me/i.test(uri)) {
    throw new Error('Set MONGODB_URI in server/.env before starting the API.');
  }
  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');
  return mongoose.connection;
}

export default mongoose;
