
import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import {
  Prisma,
  type Book,
} from '../../generated/prisma/client.js';

import { PrismaService } from '../prisma/prisma.service.js';

import type {
  CreateBookDto,
  UpdateBookDto,
  QueryBooksDto,
} from './schemas/book.schema.js';

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    page: number,
    limit: number,
    category?: QueryBooksDto['category'],
  ) {
    const where = category ? { category } : {};

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data: data.map((book) => this.toResponse(book)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async search(keyword: string) {
    const needle = keyword.toLowerCase();

    // LOCATE ค้นตามตัวอักษร จึงไม่ตีความ % และ _ เป็น wildcard
    const books = await this.prisma.$queryRaw<Book[]>`
      SELECT id, title, author, category, price, year, isbn, stock, createdAt
      FROM books
      WHERE LOCATE(
        CAST(${needle} AS BINARY),
        CAST(LOWER(CONCAT(title, ' ', author)) AS BINARY)
      ) > 0
      ORDER BY id ASC
    `;

    return books.map((book) => this.toResponse(book));
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
    });

    if (!book) {
      throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
    }

    return this.toResponse(book);
  }

  async create(input: CreateBookDto) {
    try {
      const book = await this.prisma.book.create({
        data: {
          title: input.title,
          author: input.author,
          category: input.category,
          price: input.price,
          year: input.year,
          isbn: input.isbn,
          stock: input.stock,
        },
      });

      return this.toResponse(book);
    } catch (error) {
      this.toHttpError(error);
    }
  }

  async update(id: number, changes: UpdateBookDto) {
    try {
      const book = await this.prisma.book.update({
        where: { id },
        data: changes,
      });

      return this.toResponse(book);
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  async remove(id: number) {
    try {
      return await this.prisma.book.delete({
        where: { id },
      });
    } catch (error) {
      this.toHttpError(error, id);
    }
  }

  private toResponse(book: Book) {
    return {
      ...book,
      price: book.price.toNumber(),
    };
  }

  private toHttpError(error: unknown, id?: number): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025' && id !== undefined) {
        throw new NotFoundException(`ไม่พบหนังสือรหัส ${id}`);
      }

      if (error.code === 'P2002') {
        throw new ConflictException({
          statusCode: 409,
          message: 'ข้อมูลซ้ำกับรายการที่มีอยู่แล้ว',
          errors: [{ field: 'isbn', message: 'ISBN นี้ถูกใช้ไปแล้ว' }],
        });
      }

      if (error.code === 'P2000') {
        const details = error.meta?.driverAdapterError as
          | { cause?: { column?: string } }
          | undefined;
        const column = details?.cause?.column ?? error.meta?.column_name;

        throw new BadRequestException({
          statusCode: 400,
          message: 'ข้อมูลที่ส่งมาไม่ถูกต้อง',
          errors: [
            {
              field: typeof column === 'string' ? column : 'body',
              message: 'ข้อความยาวเกินขนาดที่ฐานข้อมูลรับได้',
            },
          ],
        });
      }
    }

    throw error;
  }
}
