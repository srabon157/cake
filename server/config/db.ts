import mongoose from 'mongoose';

let isConnecting = false;
let shutdownRegistered = false;

export function getMongoStatusLabel(): string {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    case 3:
      return 'disconnecting';
    default:
      return 'disconnected';
  }
}

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1 || isConnecting) {
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<YOUR_PASSWORD>') || uri.includes('<username>')) {
    throw new Error(
      'MONGODB_URI is not configured with a valid password and cluster host in .env.'
    );
  }

  isConnecting = true;
  try {
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected.');
    });

    await mongoose.connect(uri);
    const dbName = mongoose.connection.name || 'crave_bake';
    console.log(`MongoDB Atlas connected (database: ${dbName})`);

    if (!shutdownRegistered) {
      shutdownRegistered = true;
      const gracefulShutdown = async (signal: string) => {
        console.log(`Received ${signal}. Closing MongoDB connection...`);
        await mongoose.disconnect();
        process.exit(0);
      };
      process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
      process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));
    }
  } finally {
    isConnecting = false;
  }
}
