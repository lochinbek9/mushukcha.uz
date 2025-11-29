import { Cat, Stats } from '../types';

const STORAGE_KEY = 'mushukcha_cats';

// Initial dummy data to populate the store if empty
const INITIAL_DATA: Cat[] = [
  {
    id: '1',
    name: 'Britaniya qisqa junli',
    price: 2500000,
    description: "Juda mehribon va aqlli mushuk. Bolalar bilan yaxshi chiqishadi. Rangi kulrang, ko'zlari to'q sari.",
    image: 'https://picsum.photos/id/237/800/800',
    additionalImages: [
      'https://picsum.photos/id/237/800/800',
      'https://picsum.photos/id/219/800/800',
      'https://picsum.photos/id/40/800/800'
    ],
    phoneNumber: '+998 90 123 45 67',
    region: 'Toshkent shahri',
    district: 'Yunusobod',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString() // 2 days ago
  },
  {
    id: '2',
    name: 'Shotlandiya quloqdor',
    price: 3200000,
    description: "Noyob quloq tuzilishiga ega. O'yinqaroq va juda sadoqatli. Uy sharoitiga tez moslashadi.",
    image: 'https://picsum.photos/id/40/800/800',
    additionalImages: [],
    phoneNumber: '+998 91 234 56 78',
    region: 'Samarqand viloyati',
    district: 'Samarqand sh',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString() // 10 days ago
  },
  {
    id: '3',
    name: 'Meyn-kun',
    price: 5000000,
    description: "Yirik va viqorli mushuk. Xuddiki kichik sher. Juda aqlli va o'rgatish oson.",
    image: 'https://picsum.photos/id/219/800/800',
    additionalImages: [],
    phoneNumber: '+998 93 345 67 89',
    region: 'Toshkent viloyati',
    district: 'Chirchiq',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // 2 hours ago
  }
];

export const getCats = (): Cat[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    return INITIAL_DATA;
  }
  return JSON.parse(stored).sort((a: Cat, b: Cat) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getCatById = (id: string): Cat | undefined => {
  const cats = getCats();
  return cats.find(c => c.id === id);
};

export const addCat = (cat: Omit<Cat, 'id' | 'createdAt'>): Cat => {
  const cats = getCats();
  const newCat: Cat = {
    ...cat,
    id: Math.random().toString(36).substr(2, 9),
    createdAt: new Date().toISOString(),
    additionalImages: cat.additionalImages || []
  };
  const updatedCats = [newCat, ...cats];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCats));
  return newCat;
};

export const updateCat = (id: string, updatedData: Partial<Omit<Cat, 'id' | 'createdAt'>>): void => {
  const cats = getCats();
  const index = cats.findIndex(c => c.id === id);
  if (index !== -1) {
    cats[index] = { ...cats[index], ...updatedData };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cats));
  }
};

export const deleteCat = (id: string): void => {
  const cats = getCats();
  const updatedCats = cats.filter(c => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCats));
};

export const calculateStats = (): Stats => {
  const cats = getCats();
  const now = new Date();
  const oneDay = 24 * 60 * 60 * 1000;

  // Filter helpers
  const isToday = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  };

  const isWithinDays = (dateStr: string, days: number) => {
    return (now.getTime() - new Date(dateStr).getTime()) < (days * oneDay);
  };
  
  const isBetweenDays = (dateStr: string, startDay: number, endDay: number) => {
    const diff = now.getTime() - new Date(dateStr).getTime();
    return diff >= (startDay * oneDay) && diff < (endDay * oneDay);
  };

  const todayCount = cats.filter(c => isToday(c.createdAt)).length;
  const weekCount = cats.filter(c => isWithinDays(c.createdAt, 7)).length;
  const monthCount = cats.filter(c => isWithinDays(c.createdAt, 30)).length;

  // Comparison Logic (Previous Week/Month)
  const prevWeekCount = cats.filter(c => isBetweenDays(c.createdAt, 7, 14)).length;
  const prevMonthCount = cats.filter(c => isBetweenDays(c.createdAt, 30, 60)).length;

  const calculateGrowth = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  return {
    total: cats.length,
    addedToday: todayCount,
    addedWeek: weekCount,
    addedMonth: monthCount,
    growth: {
      week: calculateGrowth(weekCount, prevWeekCount),
      month: calculateGrowth(monthCount, prevMonthCount)
    }
  };
};