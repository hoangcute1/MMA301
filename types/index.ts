// Handbag types for the app

export interface Handbag {
  id: string;
  handbagName: string;
  cost: number;
  category: string;
  color: string[];
  gender: boolean; // true = female, false = male
  uri: string;
  brand: string;
  percentOff: number;
}

export interface Feedback {
  id: string;
  handbagId: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
}

export type Brand = 'All' | 'Bvlgari' | 'Michael Kors' | 'Burberry' | 'Ferragamo' | 'Fendi';

export const BRANDS: Brand[] = ['All', 'Bvlgari', 'Michael Kors', 'Burberry', 'Ferragamo', 'Fendi'];
