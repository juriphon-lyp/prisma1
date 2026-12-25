import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma, type Booking } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateBookingDto,
  QueryBookingsDto,
  UpdateBookingDto,
} from './schemas/booking.schema.js';

// คอลัมน์ DATE รับและคืนค่าเป็น Date ส่วน API ใช้ข้อความ YYYY-MM-DD
const toDate = (date: string) => new Date(`${date}T00:00:00Z`);

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  // GET /v1/bookings
  async findAll({ room, date, page, limit }: QueryBookingsDto) {
    const where = { room, date: date ? toDate(date) : undefined };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return {
      data: data.map((booking) => this.toResponse(booking)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // GET /v1/bookings/search
  async search(keyword: string) {
    const needle = keyword.toLowerCase();

    // LOCATE ค้นตามตัวอักษร จึงไม่ตีความ % และ _ เป็น wildcard
    const bookings = await this.prisma.$queryRaw<Booking[]>`
      SELECT id, room, bookingCode, bookedBy, date, startHour, hours
      FROM bookings
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(bookedBy) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;

    return bookings.map((booking) => this.toResponse(booking));
  }

  // GET /v1/bookings/:id
  async findOne(id: number) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });

    if (!booking) {
      throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
    }

    return this.toResponse(booking);
  }

  // POST /v1/bookings
  async create(input: CreateBookingDto) {
    try {
      const booking = await this.prisma.booking.create({
        data: { ...input, date: toDate(input.date) },
      });

      return this.toResponse(booking);
    } catch (error) {
      this.toHttpError(error);
    }
  }

  // PATCH /v1/bookings/:id
  async update(id: number, input: UpdateBookingDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const booking = await tx.booking.update({
          where: { id },
          data: { ...input, date: input.date ? toDate(input.date) : undefined },
        });

        // เมื่อแก้เพียง startHour หรือ hours ต้องตรวจร่วมกับค่าที่เก็บไว้
        // ถ้าเกิน 20 นาฬิกา การโยนข้อผิดพลาดจะยกเลิก UPDATE ข้างบนด้วย
        if (booking.startHour + booking.hours > 20) {
          throw new BadRequestException({
            statusCode: 400,
            message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
            errors: [
              {
                field: input.hours === undefined ? 'startHour' : 'hours',
                message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20:00 น.',
              },
            ],
          });
        }

        return this.toResponse(booking);
      });
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  // DELETE /v1/bookings/:id
  async remove(id: number): Promise<void> {
    try {
      await this.prisma.booking.delete({ where: { id } });
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  private toResponse(booking: Booking) {
    return { ...booking, date: booking.date.toISOString().slice(0, 10) };
  }

  private toHttpError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025' && id !== undefined) {
        throw new NotFoundException(`ไม่พบรายการจองรหัส ${id}`);
      }

      if (error.code === 'P2002') {
        throw new ConflictException({
          statusCode: 409,
          message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
          errors: [
            { field: 'bookingCode', message: 'bookingCode นี้ถูกใช้ไปแล้ว' },
          ],
        });
      }
    }

    throw error;
  }
}
