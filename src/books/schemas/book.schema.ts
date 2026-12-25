
import { z } from 'zod';

export const BookCategorySchema = z.enum([
  'hardware',
  'system',
  'programming',
  'database',
  'network',
  'security',
  'ai',
]);

export const CreateBookSchema = z.object({
  title: z.string()
    .trim()
    .min(1, 'กรุณากรอกชื่อหนังสือ')
    .max(150, 'ชื่อหนังสือต้องไม่เกิน 150 ตัวอักษร'),

  author: z.string()
    .trim()
    .min(1, 'กรุณากรอกชื่อผู้แต่ง')
    .max(100, 'ชื่อผู้แต่งต้องไม่เกิน 100 ตัวอักษร'),

  category: BookCategorySchema,

  price: z.number()
    .int()
    .min(0, 'ราคาต้องไม่ต่ำกว่า 0')
    .max(10000, 'ราคาต้องไม่เกิน 10000'),

  year: z.number()
    .int()
    .min(2500, 'ปีต้องไม่น้อยกว่า 2500')
    .max(2600, 'ปีต้องไม่เกิน 2600'),

  isbn: z.string()
    .trim()
    .min(1, 'isbn ต้องไม่เป็นข้อความว่าง')
    .max(17, 'isbn ต้องยาวไม่เกิน 17 อักขระ')
    .optional(),

  stock: z.number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ')
    .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
    .optional(),
});

export const UpdateBookSchema = CreateBookSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'กรุณาระบุข้อมูลที่ต้องการแก้ไข',
  });

export const QueryBooksSchema = z.object({
  category: BookCategorySchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchBooksSchema = z.object({
  q: z.string().trim().min(1, 'กรุณากรอกคำค้นหา'),
});

export const BookIdSchema = z.object({
  id: z.string()
    .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
    .transform(Number)
    .pipe(
      z.number().int()
        .min(-2_147_483_648, 'id อยู่นอกช่วงของชนิด INT')
        .max(2_147_483_647, 'id อยู่นอกช่วงของชนิด INT'),
    ),
});

export type BookIdDto = z.infer<typeof BookIdSchema>;
export type CreateBookDto = z.infer<typeof CreateBookSchema>;
export type UpdateBookDto = z.infer<typeof UpdateBookSchema>;
export type QueryBooksDto = z.infer<typeof QueryBooksSchema>;
export type SearchBooksDto = z.infer<typeof SearchBooksSchema>;
