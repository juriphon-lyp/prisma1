
export type Menu = {
  id: number;
  name: string;
  shop: string;
  category: string;
  price: number;
  spicyLevel: number;
};

export const menus: Menu[] = [
  {
    id: 1,
    name: 'ข้าวกะเพราไก่',
    shop: 'ครัวป้าส้ม',
    category: 'rice',
    price: 50,
    spicyLevel: 3,
  },
  {
    id: 2,
    name: 'ข้าวผัดหมู',
    shop: 'ครัวป้าส้ม',
    category: 'rice',
    price: 45,
    spicyLevel: 1,
  },
  {
    id: 3,
    name: 'ก๋วยเตี๋ยวหมู',
    shop: 'ก๋วยเตี๋ยวลุงแดง',
    category: 'noodle',
    price: 55,
    spicyLevel: 2,
  },
  {
    id: 4,
    name: 'ผัดไทยกุ้งสด',
    shop: 'ร้านผัดไทย',
    category: 'noodle',
    price: 70,
    spicyLevel: 2,
  },
  {
    id: 5,
    name: 'ชาเย็น',
    shop: 'Fresh Drink',
    category: 'drink',
    price: 35,
    spicyLevel: 0,
  },
  {
    id: 6,
    name: 'โกโก้เย็น',
    shop: 'Fresh Drink',
    category: 'drink',
    price: 40,
    spicyLevel: 0,
  },
  {
    id: 7,
    name: 'บัวลอย',
    shop: 'ขนมหวานแม่อร',
    category: 'dessert',
    price: 30,
    spicyLevel: 0,
  },
  {
    id: 8,
    name: 'ข้าวมันไก่',
    shop: 'ร้านข้าวมันไก่',
    category: 'rice',
    price: 50,
    spicyLevel: 0,
  },
  {
    id: 9,
    name: 'ราดหน้าหมู',
    shop: 'ก๋วยเตี๋ยวลุงแดง',
    category: 'noodle',
    price: 60,
    spicyLevel: 1,
  },
  {
    id: 10,
    name: 'ไอศกรีมกะทิ',
    shop: 'ขนมหวานแม่อร',
    category: 'dessert',
    price: 25,
    spicyLevel: 0,
  },
];
