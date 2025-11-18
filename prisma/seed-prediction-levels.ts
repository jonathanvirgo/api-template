import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPredictionLevels() {
  console.log('🌱 Seeding prediction levels...');

  // Tạo các mốc level
  const levels = [
    {
      name: 'Tân thủ bảo tín',
      required_streak_days: 3,
      reward_description: 'Dự đoán đúng 3 ngày liên tiếp',
      icon: '🥉',
      order: 1,
    },
    {
      name: 'Đại hiệp bảo tín',
      required_streak_days: 6,
      reward_description: 'Dự đoán đúng 6 ngày liên tiếp',
      icon: '🥈',
      order: 2,
    },
    {
      name: 'Linh hồn của vàng',
      required_streak_days: 9,
      reward_description: 'Dự đoán đúng 9 ngày liên tiếp',
      icon: '🥇',
      order: 3,
    },
  ];

  for (const level of levels) {
    const existing = await prisma.predictionLevel.findFirst({
      where: { required_streak_days: level.required_streak_days },
    });

    if (!existing) {
      await prisma.predictionLevel.create({
        data: level,
      });
      console.log(`✅ Created level: ${level.name}`);
    } else {
      console.log(`⏭️  Level already exists: ${level.name}`);
    }
  }

  console.log('🌱 Seeding prizes...');

  // Lấy các level đã tạo
  const level3 = await prisma.predictionLevel.findFirst({
    where: { required_streak_days: 3 },
  });
  const level6 = await prisma.predictionLevel.findFirst({
    where: { required_streak_days: 6 },
  });
  const level9 = await prisma.predictionLevel.findFirst({
    where: { required_streak_days: 9 },
  });

  // Tạo prizes cho từng level
  const prizes = [
    // Level 3 prizes
    {
      name: 'Voucher 50K',
      description: 'Voucher giảm giá 50.000đ cho đơn hàng từ 500.000đ',
      type: 'voucher',
      value: '50000',
      level_id: level3?.id,
      initial_quantity: 100,
      remaining_quantity: 100,
      win_rate: 80.0, // 80% trúng
    },
    {
      name: 'Huy hiệu đồng',
      description: 'Huy hiệu Tân thủ bảo tín',
      type: 'badge',
      value: 'bronze',
      level_id: level3?.id,
      initial_quantity: 1000,
      remaining_quantity: 1000,
      win_rate: 100.0, // 100% trúng
    },
    // Level 6 prizes
    {
      name: 'Voucher 100K',
      description: 'Voucher giảm giá 100.000đ cho đơn hàng từ 1.000.000đ',
      type: 'voucher',
      value: '100000',
      level_id: level6?.id,
      initial_quantity: 50,
      remaining_quantity: 50,
      win_rate: 60.0, // 60% trúng
    },
    {
      name: 'Huy hiệu bạc',
      description: 'Huy hiệu Đại hiệp bảo tín',
      type: 'badge',
      value: 'silver',
      level_id: level6?.id,
      initial_quantity: 1000,
      remaining_quantity: 1000,
      win_rate: 100.0, // 100% trúng
    },
    // Level 9 prizes
    {
      name: 'Voucher 200K',
      description: 'Voucher giảm giá 200.000đ cho đơn hàng từ 2.000.000đ',
      type: 'voucher',
      value: '200000',
      level_id: level9?.id,
      initial_quantity: 20,
      remaining_quantity: 20,
      win_rate: 40.0, // 40% trúng
    },
    {
      name: 'Huy hiệu vàng',
      description: 'Huy hiệu Linh hồn của vàng',
      type: 'badge',
      value: 'gold',
      level_id: level9?.id,
      initial_quantity: 1000,
      remaining_quantity: 1000,
      win_rate: 100.0, // 100% trúng
    },
    {
      name: 'Quà đặc biệt',
      description: 'Quà tặng đặc biệt từ Bảo Tín Minh Hải',
      type: 'gift',
      value: 'special',
      level_id: level9?.id,
      initial_quantity: 5,
      remaining_quantity: 5,
      win_rate: 20.0, // 20% trúng
    },
  ];

  for (const prize of prizes) {
    if (!prize.level_id) continue;

    const existing = await prisma.prize.findFirst({
      where: {
        name: prize.name,
        level_id: prize.level_id,
      },
    });

    if (!existing) {
      await prisma.prize.create({
        data: prize,
      });
      console.log(`✅ Created prize: ${prize.name}`);
    } else {
      console.log(`⏭️  Prize already exists: ${prize.name}`);
    }
  }

  console.log('✅ Seeding completed!');
}

seedPredictionLevels()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
