import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';

const row = {
  id: 1,
  room: 'R301',
  bookingCode: 'BK-001',
  bookedBy: 'Somchai',
  date: new Date('2026-12-10T00:00:00Z'),
  startHour: 16,
  hours: 2,
};

describe('BookingsService', () => {
  const booking = { create: vi.fn(), update: vi.fn() };
  const prisma = {
    booking,
    $transaction: (run: (tx: unknown) => unknown) => run({ booking }),
  };
  const service = new BookingsService(prisma as unknown as PrismaService);
  const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('failed', {
      code,
      clientVersion: 'test',
    });

  beforeEach(() => vi.resetAllMocks());

  it('names bookingCode in the 409 for a duplicate', async () => {
    booking.create.mockRejectedValue(prismaError('P2002'));

    const error = await service
      .create({ date: '2026-12-10' } as never)
      .catch((e) => e);

    expect(error).toBeInstanceOf(ConflictException);
    expect(error.getResponse()).toMatchObject({
      statusCode: 409,
      errors: [{ field: 'bookingCode' }],
    });
  });

  it('answers 404 when updating a missing row', async () => {
    booking.update.mockRejectedValue(prismaError('P2025'));

    await expect(service.update(99, { hours: 1 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('returns the date as YYYY-MM-DD', async () => {
    booking.update.mockResolvedValue(row);

    await expect(service.update(1, { hours: 2 })).resolves.toMatchObject({
      date: '2026-12-10',
    });
  });

  it('refuses a partial update that ends after 20:00', async () => {
    booking.update.mockResolvedValue({ ...row, startHour: 19 });

    await expect(service.update(1, { startHour: 19 })).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
