import { z } from 'zod';

export const EquipmentTypeSchema = z.enum([
  'camera',
  'laptop',
  'sensor',
  'projector',
]);

export const EquipmentStatusSchema = z.enum([
  'available',
  'borrowed',
  'repair',
]);

const EquipmentFieldsSchema = z.object({
  name: z.string()
    .trim()
    .min(1, 'name ต้องไม่เป็นข้อความว่าง')
    .max(120, 'name ต้องยาวไม่เกิน 120 อักขระ'),

  assetCode: z.string()
    .trim()
    .min(1, 'assetCode ต้องไม่เป็นข้อความว่าง')
    .max(20, 'assetCode ต้องยาวไม่เกิน 20 อักขระ')
    .optional(),

  type: EquipmentTypeSchema,

  status: EquipmentStatusSchema,

  category: z.string()
    .trim()
    .min(1, 'category ต้องไม่เป็นข้อความว่าง')
    .max(30, 'category ต้องยาวไม่เกิน 30 อักขระ'),

  pricePerDay: z.number()
    .min(0, 'pricePerDay ต้องไม่ติดลบ')
    .max(5000, 'pricePerDay ต้องไม่เกิน 5000')
    .multipleOf(0.01, 'pricePerDay มีทศนิยมได้ไม่เกินสองตำแหน่ง'),

  stock: z.number()
    .int('stock ต้องเป็นจำนวนเต็ม')
    .min(0, 'stock ต้องไม่ติดลบ')
    .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
    .optional(),

  year: z.number()
    .int('year ต้องเป็นจำนวนเต็ม')
    .min(2550, 'year ต้องอยู่ระหว่าง 2550-2569')
    .max(2569, 'year ต้องอยู่ระหว่าง 2550-2569'),
});

export const CreateEquipmentSchema = EquipmentFieldsSchema.strict();

export const UpdateEquipmentSchema = EquipmentFieldsSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'กรุณาระบุข้อมูลที่ต้องการแก้ไข',
  });

export const QueryEquipmentsSchema = z.object({
  type: EquipmentTypeSchema.optional(),
  status: EquipmentStatusSchema.optional(),
  page: z.coerce.number()
    .int('page ต้องเป็นจำนวนเต็ม')
    .min(1, 'page ต้องเป็นจำนวนเต็มตั้งแต่ 1')
    .default(1),
  limit: z.coerce.number()
    .int('limit ต้องเป็นจำนวนเต็ม')
    .min(1, 'limit ต้องอยู่ระหว่าง 1-50')
    .max(50, 'limit ต้องอยู่ระหว่าง 1-50')
    .default(10),
});

export const SearchEquipmentsSchema = z.object({
  q: z.string('กรุณาระบุคำค้น q').trim().min(1, 'กรุณาระบุคำค้น q'),
});

export const EquipmentIdSchema = z.object({
  id: z.string()
    .regex(/^-?\d+$/, 'id ต้องเป็นจำนวนเต็ม')
    .transform(Number)
    .pipe(
      z.number().int()
        .min(-2_147_483_648, 'id อยู่นอกช่วงของชนิด INT')
        .max(2_147_483_647, 'id อยู่นอกช่วงของชนิด INT'),
    ),
});

export type CreateEquipmentDto = z.infer<typeof CreateEquipmentSchema>;
export type UpdateEquipmentDto = z.infer<typeof UpdateEquipmentSchema>;
export type QueryEquipmentsDto = z.infer<typeof QueryEquipmentsSchema>;
export type SearchEquipmentsDto = z.infer<typeof SearchEquipmentsSchema>;
export type EquipmentIdDto = z.infer<typeof EquipmentIdSchema>;
