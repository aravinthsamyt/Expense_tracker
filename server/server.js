import 'dotenv/config';
import app from './app.js';
import { connectMongo } from './config/database.js';

async function startServer() {
  if (!process.env.JWT_SECRET) {
    throw new Error(
      'JWT_SECRET is required. Copy .env.example to .env and set a private random value.',
    );
  }

  await connectMongo();

  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`PennyWise API listening on ${port}; MongoDB is connected.`);
  });
}

startServer().catch((error) => {
  console.error('PennyWise API failed to start:', error.message);
  process.exitCode = 1;
});
