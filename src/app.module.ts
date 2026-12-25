
import { Module } from '@nestjs/common';
import { EquipmentsModule } from './equipments/equipments.module.js';
import { MenusModule } from './menus/menus.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { BooksModule } from './books/books.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

@Module({
  imports: [
    PrismaModule,
    EquipmentsModule,
    MenusModule,
    BookingsModule,
    BooksModule,
  ],
})
export class AppModule {}
