
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  HttpCode,
  BadRequestException,
} from '@nestjs/common';

import { MenusService } from './menus.service.js';

@Controller({
  path: 'menus',
  version: '1',
})
export class MenusController {
  constructor(private readonly menusService: MenusService) {}

  @Get()
  findAll(
    @Query('shop') shop?: string,
    @Query('maxPrice') maxPriceText?: string,
    @Query('page') pageText = '1',
    @Query('limit') limitText = '10',
  ) {
    const page = Number(pageText);
    const limit = Number(limitText);

    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException(
        'page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป',
      );
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      throw new BadRequestException(
        'limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง 50',
      );
    }

    let maxPrice: number | undefined;

    if (maxPriceText !== undefined) {
      if (maxPriceText.trim() === '') {
        throw new BadRequestException(
          'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
        );
      }

      maxPrice = Number(maxPriceText);

      if (!Number.isInteger(maxPrice) || maxPrice < 0) {
        throw new BadRequestException(
          'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
        );
      }
    }

    return this.menusService.findAll(
      shop,
      maxPrice,
      page,
      limit,
    );
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') {
      throw new BadRequestException(
        'ต้องระบุคำค้น q ใน Query String',
      );
    }

    return this.menusService.search(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.menusService.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.menusService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: Record<string, unknown>,
  ) {
    return this.menusService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.menusService.remove(id);
  }
}
