
export type Equipment = {
  id: number;
  name: string;
  type: 'camera' | 'laptop' | 'sensor' | 'projector';
  status: 'available' | 'borrowed' | 'repair';
  category: string;
  pricePerDay: number;
  stock: number;
  year: number;
};

export const equipments: Equipment[] = [
  { id: 1, name: 'Canon EOS 90D', type: 'camera', status: 'available', category: 'photography', pricePerDay: 300, stock: 3, year: 2562 },
  { id: 2, name: 'Sony A6400', type: 'camera', status: 'borrowed', category: 'photography', pricePerDay: 350, stock: 0, year: 2563 },
  { id: 3, name: 'Dell Latitude 5420', type: 'laptop', status: 'available', category: 'computer', pricePerDay: 250, stock: 5, year: 2564 },
  { id: 4, name: 'MacBook Air M1', type: 'laptop', status: 'borrowed', category: 'computer', pricePerDay: 400, stock: 0, year: 2564 },
  { id: 5, name: 'Arduino Uno', type: 'sensor', status: 'available', category: 'electronics', pricePerDay: 50, stock: 20, year: 2560 },
  { id: 6, name: 'Temperature Sensor', type: 'sensor', status: 'repair', category: 'electronics', pricePerDay: 80, stock: 0, year: 2561 },
  { id: 7, name: 'Epson Projector', type: 'projector', status: 'available', category: 'presentation', pricePerDay: 200, stock: 2, year: 2562 },
  { id: 8, name: 'BenQ Projector', type: 'projector', status: 'borrowed', category: 'presentation', pricePerDay: 220, stock: 0, year: 2563 },
  { id: 9, name: 'Nikon D7500', type: 'camera', status: 'repair', category: 'photography', pricePerDay: 320, stock: 0, year: 2565 },
  { id: 10, name: 'HP ProBook 450', type: 'laptop', status: 'available', category: 'computer', pricePerDay: 180, stock: 4, year: 2566 },
];
