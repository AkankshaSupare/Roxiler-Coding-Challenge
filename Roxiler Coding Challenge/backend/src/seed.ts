/**
 * Run once to seed an admin user:
 *   npx ts-node src/seed.ts
 */
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'store_rating',
  entities: [__dirname + '/**/*.entity.{ts,js}'],
  synchronize: true,
});

async function seed() {
  await AppDataSource.initialize();
  const userRepo = AppDataSource.getRepository('users');

  const existing = await userRepo.findOne({ where: { email: 'admin@example.com' } });
  if (existing) { console.log('Admin already exists'); process.exit(0); }

  await userRepo.save({
    name: 'System Administrator User',
    email: 'admin@example.com',
    password: await bcrypt.hash('Admin@1234', 10),
    address: '123 Admin Street, Admin City, Country',
    role: 'admin',
  });
  console.log('Admin created: admin@example.com / Admin@1234');
  await AppDataSource.destroy();
}

seed().catch(console.error);
