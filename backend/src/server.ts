import 'dotenv/config';
import app from './app';
import { prisma } from './config/database';

const PORT = process.env.PORT || 5000;

/**
 * Bootstrap the HTTP server.
 * Verifies database connection before accepting requests.
 */
async function main() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('✅ Database connected successfully');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📖 Health check: http://localhost:${PORT}/health`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

main();
