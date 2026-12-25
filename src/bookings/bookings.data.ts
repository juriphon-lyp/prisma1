
export type Booking = {
  id: number;
  room: string;
  bookedBy: string;
  date: string;
  startHour: number;
  hours: number;
};

export const bookings: Booking[] = [
  {
    id: 1,
    room: 'R301',
    bookedBy: 'Somchai',
    date: '2026-12-10',
    startHour: 9,
    hours: 2,
  },
  {
    id: 2,
    room: 'R302',
    bookedBy: 'Suda',
    date: '2026-12-10',
    startHour: 13,
    hours: 1,
  },
  {
    id: 3,
    room: 'R401',
    bookedBy: 'Anan',
    date: '2026-12-11',
    startHour: 10,
    hours: 3,
  },
  {
    id: 4,
    room: 'R402',
    bookedBy: 'Mali',
    date: '2026-12-11',
    startHour: 14,
    hours: 2,
  },
  {
    id: 5,
    room: 'R301',
    bookedBy: 'Kanya',
    date: '2026-12-12',
    startHour: 8,
    hours: 1,
  },
  {
    id: 6,
    room: 'R302',
    bookedBy: 'Narin',
    date: '2026-12-12',
    startHour: 15,
    hours: 2,
  },
  {
    id: 7,
    room: 'R401',
    bookedBy: 'Pim',
    date: '2026-12-13',
    startHour: 11,
    hours: 4,
  },
  {
    id: 8,
    room: 'R402',
    bookedBy: 'Wichai',
    date: '2026-12-13',
    startHour: 16,
    hours: 1,
  },
  {
    id: 9,
    room: 'R301',
    bookedBy: 'Somying',
    date: '2026-12-14',
    startHour: 12,
    hours: 2,
  },
  {
    id: 10,
    room: 'R302',
    bookedBy: 'Thana',
    date: '2026-12-14',
    startHour: 17,
    hours: 1,
  },
];
