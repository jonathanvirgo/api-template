import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Start seeding...');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  // Create Roles
  console.log('👥 Creating roles...');
  const adminRole = await prisma.role.create({
    data: {
      name: 'ADMIN',
      display_name: 'Administrator with full access',
    },
  });

  const userRole = await prisma.role.create({
    data: {
      name: 'USER',
      display_name: 'Regular user with limited access',
    },
  });

  console.log('✅ Roles created:', { adminRole, userRole });

  // Create Users
  console.log('👤 Creating users...');
  const hashedPassword = await bcrypt.hash('password123', 10);

  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin',
      fullname: '',
      phone: '+84123456789',
      role_id: adminRole.id,
    },
  });

  const regularUser = await prisma.user.create({
    data: {
      email: 'user@example.com',
      password: hashedPassword,
      name: 'Regular',
      fullname: '',
      phone: '+84987654321',
      role_id: userRole.id,
    },
  });

  console.log('✅ Users created:', { adminUser, regularUser });

  console.log('🎉 Seeding finished successfully!');
  console.log('\n📝 Sample credentials:');
  console.log('Admin: admin@example.com / password123');
  console.log('User: user@example.com / password123');
  console.log('Account: account@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
