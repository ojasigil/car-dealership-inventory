import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dealership.com' },
    update: {},
    create: {
      email: 'admin@dealership.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
    },
  });

  // Create regular user
  const userPassword = await bcrypt.hash('user123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'user@dealership.com' },
    update: {},
    create: {
      email: 'user@dealership.com',
      password: userPassword,
      name: 'Regular User',
      role: 'USER',
    },
  });

  // Seed vehicles
  const vehicles = [
    { make: 'Toyota', model: 'Camry', category: 'Sedan', price: 25000, quantity: 5, year: 2024, color: 'White' },
    { make: 'Honda', model: 'Civic', category: 'Sedan', price: 22000, quantity: 3, year: 2024, color: 'Blue' },
    { make: 'Ford', model: 'Mustang', category: 'Sports', price: 45000, quantity: 2, year: 2024, color: 'Red' },
    { make: 'Tesla', model: 'Model 3', category: 'Electric', price: 42000, quantity: 4, year: 2024, color: 'Black' },
    { make: 'BMW', model: 'X5', category: 'SUV', price: 65000, quantity: 1, year: 2024, color: 'Silver' },
    { make: 'Toyota', model: 'RAV4', category: 'SUV', price: 32000, quantity: 6, year: 2024, color: 'Grey' },
  ];

  for (const vehicle of vehicles) {
    await prisma.vehicle.create({ data: vehicle });
  }

  console.log('✅ Database seeded successfully');
  console.log('👤 Admin:', admin.email, '/ Password: admin123');
  console.log('👤 User:', user.email, '/ Password: user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
