
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  HttpCode,
} from '@nestjs/common';

import { BooksService } from './books.service.js';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';

import {
  CreateBookSchema,
  UpdateBookSchema,
  QueryBooksSchema,
  SearchBooksSchema,
  BookIdSchema,
  type BookIdDto,
  type CreateBookDto,
  type UpdateBookDto,
  type QueryBooksDto,
  type SearchBooksDto,
} from './schemas/book.schema.js';

@Controller({ path: 'books', version: '1' })
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  // GET: แสดงรายการหนังสือทั้งหมด และกรองตามหมวดหมู่
  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBooksSchema))
    query: QueryBooksDto,
  ) {
    return this.booksService.findAll(
      query.page,
      query.limit,
      query.category,
    );
  }

  // GET: ค้นหาหนังสือ
  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchBooksSchema))
    query: SearchBooksDto,
  ) {
    return {
      data: await this.booksService.search(query.q),
    };
  }

  // GET: แสดงหนังสือตาม ID
  @Get(':id')
  findOne(
    @Param(new ZodValidationPipe(BookIdSchema))
    params: BookIdDto,
  ) {
    return this.booksService.findOne(params.id);
  }

  // POST: เพิ่มหนังสือ
  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookSchema))
    dto: CreateBookDto,
  ) {
    return this.booksService.create(dto);
  }

  // PATCH: แก้ไขหนังสือ
  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(BookIdSchema))
    params: BookIdDto,
    @Body(new ZodValidationPipe(UpdateBookSchema))
    dto: UpdateBookDto,
  ) {
    return this.booksService.update(params.id, dto);
  }

  // DELETE: ลบหนังสือ
  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(BookIdSchema))
    params: BookIdDto,
  ) {
    await this.booksService.remove(params.id);
  }
}
