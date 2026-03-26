// Shared domain models used across the frontend

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isActive: boolean;
  provider?: 'local' | 'google' | 'facebook';
  avatar?: string;
  createdAt: string;
}

export interface Room {
  _id: string;
  name: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  type: 'single' | 'double' | 'suite' | 'deluxe' | 'family';
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  isActive: boolean;
  roomNumber: number;
  rating: number;
  createdAt: string;
}

export type PaymentMethod = 'paypal' | 'iban' | 'card' | 'hotel';
export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface Booking {
  _id: string;
  userId: string | User;
  roomId: string | Room;
  user?: { name?: string; email?: string };
  room?: { name?: string } | string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  specialRequests?: string;
  adminResponse?: string;
  adminNotes?: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  paymentDetails?: Record<string, any>;
  createdAt: string;
}

export interface IbanDetails {
  bankName: string;
  iban: string;
  swift: string;
  accountHolder: string;
  instructions: string;
}

export interface Reservation {
  _id: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  date: string;
  time: string;
  numberOfGuests: number;
  user?: { name?: string; email?: string };
  name?: string;
  guests?: number;
  specialRequests?: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  adminResponse?: string;
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: 'antipasto' | 'primo' | 'secondo' | 'dolce' | 'bevande' | 'vino';
  allergens: string[];
  image?: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AuthResponse {
  user: User;
  token: string;
}


export interface Room {
  _id: string;
  name: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  type: 'single' | 'double' | 'suite' | 'deluxe' | 'family';
  amenities: string[];
  images: string[];
  isAvailable: boolean;
  isActive: boolean;
  roomNumber: number;
  rating: number;
  createdAt: string;
}

export interface Booking {
  _id: string;
  userId: string | User;
  roomId: string | Room;
  user?: { name?: string; email?: string };
  room?: { name?: string } | string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  checkIn: string;
  checkOut: string;
  numberOfGuests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  specialRequests?: string;
  adminResponse?: string;
  adminNotes?: string;
  createdAt: string;
}

export interface Reservation {
  _id: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  date: string;
  time: string;
  numberOfGuests: number;
  user?: { name?: string; email?: string };
  name?: string;
  guests?: number;
  specialRequests?: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'cancelled';
  adminResponse?: string;
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: 'antipasto' | 'primo' | 'secondo' | 'dolce' | 'bevande' | 'vino';
  allergens: string[];
  image?: string;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AuthResponse {
  user: User;
  token: string;
}
