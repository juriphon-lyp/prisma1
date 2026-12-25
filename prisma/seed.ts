
import 'dotenv/config';

import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { bookings } from '../src/bookings/bookings.data.js';
import { books } from '../src/books/books.data.js';
import { equipments } from '../src/equipments/equipments.data.js';

const databaseUrl = new URL(process.env.DATABASE_URL!);

const adapter = new PrismaMariaDb({
  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 3306),
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseUrl.pathname.slice(1),
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

// update: {} คงรายการที่มีอยู่แล้วไว้ จึงสั่ง seed ซ้ำได้
async function main() {
  await prisma.$transaction([
    ...books.map((book) =>
      prisma.book.upsert({
        where: { id: book.id },
        create: book,
        update: {},
      }),
    ),
    ...equipments.map((equipment) =>
      prisma.equipment.upsert({
        where: { id: equipment.id },
        create: equipment,
        update: {},
      }),
    ),
    ...bookings.map((booking) =>
      prisma.booking.upsert({
        where: { id: booking.id },
        create: { ...booking, date: new Date(`${booking.date}T00:00:00Z`) },
        update: {},
      }),
    ),
  ]);

  console.log(
    `ข้อมูลตั้งต้นพร้อมแล้ว books ${books.length} รายการ, equipments ${equipments.length} รายการ, bookings ${bookings.length} รายการ`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
