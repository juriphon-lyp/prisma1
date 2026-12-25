import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe.js';
import { BookingsService } from './bookings.service.js';
import {
  BookingIdSchema,
  CreateBookingSchema,
  QueryBookingsSchema,
  SearchBookingsSchema,
  UpdateBookingSchema,
  type BookingIdDto,
  type CreateBookingDto,
  type QueryBookingsDto,
  type SearchBookingsDto,
  type UpdateBookingDto,
} from './schemas/booking.schema.js';

@Controller({ path: 'bookings', version: '1' })
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get()
  findAll(
    @Query(new ZodValidationPipe(QueryBookingsSchema)) query: QueryBookingsDto,
  ) {
    return this.bookingsService.findAll(query);
  }

  @Get('search')
  async search(
    @Query(new ZodValidationPipe(SearchBookingsSchema))
    { q }: SearchBookingsDto,
  ) {
    return { data: await this.bookingsService.search(q) };
  }

  @Get(':id')
  findOne(@Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto) {
    return this.bookingsService.findOne(id);
  }

  @Post()
  create(
    @Body(new ZodValidationPipe(CreateBookingSchema)) dto: CreateBookingDto,
  ) {
    return this.bookingsService.create(dto);
  }

  @Patch(':id')
  update(
    @Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto,
    @Body(new ZodValidationPipe(UpdateBookingSchema)) dto: UpdateBookingDto,
  ) {
    return this.bookingsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(
    @Param(new ZodValidationPipe(BookingIdSchema)) { id }: BookingIdDto,
  ): Promise<void> {
    await this.bookingsService.remove(id);
  }
}
