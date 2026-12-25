import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Prisma, type Equipment } from '../../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateEquipmentDto,
  QueryEquipmentsDto,
  UpdateEquipmentDto,
} from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll({ type, status, page, limit }: QueryEquipmentsDto) {
    const where = { type, status };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.equipment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.equipment.count({ where }),
    ]);

    return {
      data: data.map((equipment) => this.toResponse(equipment)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();

    // LOCATE ค้นตามตัวอักษร จึงไม่ตีความ % และ _ เป็น wildcard
    const equipments = await this.prisma.$queryRaw<Equipment[]>`
      SELECT id, name, assetCode, type, status, category, pricePerDay, stock, year
      FROM equipments
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(name) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;

    return equipments.map((equipment) => this.toResponse(equipment));
  }

  async findOne(id: number) {
    const equipment = await this.prisma.equipment.findUnique({
      where: { id },
    });

    if (!equipment) {
      throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    }

    return this.toResponse(equipment);
  }

  async create(data: CreateEquipmentDto) {
    try {
      const equipment = await this.prisma.equipment.create({ data });

      return this.toResponse(equipment);
    } catch (error) {
      this.toHttpError(error);
    }
  }

  async update(id: number, data: UpdateEquipmentDto) {
    try {
      const equipment = await this.prisma.equipment.update({
        where: { id },
        data,
      });

      return this.toResponse(equipment);
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  async borrow(id: number) {
    return this.prisma.$transaction(async (tx) => {
      // ตรวจ stock ในคำสั่ง UPDATE เดียวกัน เพื่อกันการยืมเกินเมื่อมีคำขอพร้อมกัน
      const { count } = await tx.equipment.updateMany({
        where: { id, stock: { gt: 0 } },
        data: { stock: { decrement: 1 } },
      });

      const equipment = await tx.equipment.findUnique({ where: { id } });

      if (!equipment) {
        throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
      }

      if (count === 0) {
        throw new BadRequestException({
          statusCode: 400,
          message: 'ไม่สามารถยืมได้ เนื่องจากอุปกรณ์หมด',
          errors: [{ field: 'stock', message: 'ไม่มีอุปกรณ์เหลือให้ยืม' }],
        });
      }

      return this.toResponse(equipment);
    });
  }

  async remove(id: number): Promise<void> {
    try {
      await this.prisma.equipment.delete({ where: { id } });
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  private toResponse(equipment: Equipment) {
    return {
      ...equipment,
      pricePerDay: equipment.pricePerDay.toNumber(),
    };
  }

  private toHttpError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025' && id !== undefined) {
        throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
      }

      if (error.code === 'P2002') {
        throw new ConflictException({
          statusCode: 409,
          message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
          errors: [
            { field: 'assetCode', message: 'assetCode นี้ถูกใช้ไปแล้ว' },
          ],
        });
      }
    }

    throw error;
  }
}
