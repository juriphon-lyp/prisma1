import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import { EquipmentsService } from './equipments.service.js';

const row = {
  id: 1,
  name: 'Canon EOS 90D',
  assetCode: 'CAM-001',
  type: 'camera',
  status: 'available',
  category: 'photography',
  pricePerDay: new Prisma.Decimal('300.50'),
  stock: 2,
  year: 2562,
};

describe('EquipmentsService', () => {
  const equipment = {
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    findUnique: vi.fn(),
  };
  const prisma = {
    equipment,
    $transaction: (run: (tx: unknown) => unknown) => run({ equipment }),
  };
  const service = new EquipmentsService(prisma as unknown as PrismaService);
  const prismaError = (code: string) =>
    new Prisma.PrismaClientKnownRequestError('failed', {
      code,
      clientVersion: 'test',
    });

  beforeEach(() => vi.resetAllMocks());

  it('names assetCode in the 409 for a duplicate', async () => {
    equipment.create.mockRejectedValue(prismaError('P2002'));

    const error = await service.create({} as never).catch((e) => e);

    expect(error).toBeInstanceOf(ConflictException);
    expect(error.getResponse()).toMatchObject({
      statusCode: 409,
      errors: [{ field: 'assetCode' }],
    });
  });

  it('answers 404 when updating a missing row', async () => {
    equipment.update.mockRejectedValue(prismaError('P2025'));

    await expect(service.update(99, { stock: 1 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('decrements stock only when some is left', async () => {
    equipment.updateMany.mockResolvedValue({ count: 1 });
    equipment.findUnique.mockResolvedValue(row);

    await expect(service.borrow(1)).resolves.toMatchObject({
      pricePerDay: 300.5,
    });
    expect(equipment.updateMany).toHaveBeenCalledWith({
      where: { id: 1, stock: { gt: 0 } },
      data: { stock: { decrement: 1 } },
    });
  });

  it('refuses to borrow with 400 when stock is zero', async () => {
    equipment.updateMany.mockResolvedValue({ count: 0 });
    equipment.findUnique.mockResolvedValue({ ...row, stock: 0 });

    await expect(service.borrow(1)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('answers 404 when borrowing a missing row', async () => {
    equipment.updateMany.mockResolvedValue({ count: 0 });
    equipment.findUnique.mockResolvedValue(null);

    await expect(service.borrow(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
