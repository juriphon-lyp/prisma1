
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { Menu, menus } from './menus.data.js';

const CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'];

@Injectable()
export class MenusService {
  private items: Menu[] = [...menus];
  private nextId = 11;

  private validate(input: Record<string, unknown>, partial = false) {
    const allowed = [
      'name',
      'shop',
      'category',
      'price',
      'spicyLevel',
    ];

    for (const key of Object.keys(input)) {
      if (!allowed.includes(key)) {
        throw new BadRequestException(`ไม่อนุญาตให้ส่ง ${key}`);
      }
    }

    if (!partial) {
      for (const key of allowed) {
        if (!(key in input)) {
          throw new BadRequestException(`กรุณาระบุ ${key}`);
        }
      }
    }

    if ('name' in input) {
      if (
        typeof input.name !== 'string' ||
        input.name.trim().length < 1 ||
        input.name.length > 120
      ) {
        throw new BadRequestException(
          'name ต้องมีความยาว 1-120 อักขระ',
        );
      }
    }

    if ('shop' in input) {
      if (
        typeof input.shop !== 'string' ||
        input.shop.trim().length < 1 ||
        input.shop.length > 60
      ) {
        throw new BadRequestException(
          'shop ต้องมีความยาว 1-60 อักขระ',
        );
      }
    }

    if (
      'category' in input &&
      (typeof input.category !== 'string' ||
        !CATEGORIES.includes(input.category))
    ) {
      throw new BadRequestException('category ไม่ถูกต้อง');
    }

    if ('price' in input) {
      if (
        !Number.isInteger(input.price) ||
        (input.price as number) < 10 ||
        (input.price as number) > 500
      ) {
        throw new BadRequestException(
          'price ต้องเป็นจำนวนเต็ม 10-500',
        );
      }
    }

    if ('spicyLevel' in input) {
      if (
        !Number.isInteger(input.spicyLevel) ||
        (input.spicyLevel as number) < 0 ||
        (input.spicyLevel as number) > 5
      ) {
        throw new BadRequestException(
          'spicyLevel ต้องเป็นจำนวนเต็ม 0-5',
        );
      }
    }

    if (partial && Object.keys(input).length === 0) {
      throw new BadRequestException(
        'กรุณาระบุข้อมูลที่ต้องการแก้ไข',
      );
    }
  }

  findAll(
    shop: string | undefined,
    maxPrice: number | undefined,
    page: number,
    limit: number,
  ) {
    if (
      maxPrice !== undefined &&
      (!Number.isInteger(maxPrice) || maxPrice < 0)
    ) {
      throw new BadRequestException(
        'maxPrice ต้องเป็นจำนวนเต็มตั้งแต่ 0 ขึ้นไป',
      );
    }

    const filtered = this.items.filter((item) => {
      return (
        (!shop || item.shop === shop) &&
        (maxPrice === undefined || item.price <= maxPrice)
      );
    });

    const start = (page - 1) * limit;

    return {
      data: filtered.slice(start, start + limit),
      meta: {
        page,
        limit,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / limit),
      },
    };
  }

  search(q: string) {
    const keyword = q.toLowerCase();

    return {
      data: this.items.filter(
        (item) =>
          item.name.toLowerCase().includes(keyword) ||
          item.shop.toLowerCase().includes(keyword),
      ),
    };
  }

  findOne(id: number): Menu {
    const menu = this.items.find((item) => item.id === id);

    if (!menu) {
      throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    }

    return menu;
  }

  create(input: Record<string, unknown>): Menu {
    this.validate(input);

    const menu: Menu = {
      id: this.nextId++,
      ...(input as Omit<Menu, 'id'>),
    };

    this.items.push(menu);
    return menu;
  }

  update(id: number, input: Record<string, unknown>): Menu {
    const menu = this.findOne(id);

    this.validate(input, true);
    Object.assign(menu, input);

    return menu;
  }

  remove(id: number): void {
    const menu = this.findOne(id);
    this.items.splice(this.items.indexOf(menu), 1);
  }
}
