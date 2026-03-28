export type UserRole = "customer" | "owner" | "barber" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  barberId?: string | null;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: User;
}

export interface Shop {
  _id: string;
  name: string;
  description: string;
  address: string;
  city?: string;
  phone?: string;
  images: string[];
  slotDurationMinutes: number;
  openingHours?: Record<string, { open?: string; close?: string; closed?: boolean }>;
  isActive: boolean;
  createdAt: string;
}

export interface Barber {
  _id: string;
  shopId: string;
  displayName: string;
  bio?: string;
  specialties?: string[];
  avatar?: string;
  isActive: boolean;
  userId?: {
    name?: string;
    email?: string;
    avatar?: string;
  };
}

export interface Service {
  _id: string;
  shopId: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

export interface Slot {
  _id: string;
  shopId: string;
  barberId: string;
  date: string;
  startMinutes: number;
  endMinutes: number;
  durationMinutes: number;
  isBooked: boolean;
}

export interface Booking {
  _id: string;
  customerId?: string;
  shopId:
    | string
    | {
        _id: string;
        name: string;
        address?: string;
      };
  barberId:
    | string
    | {
        _id: string;
        displayName: string;
      };
  serviceId:
    | string
    | {
        _id: string;
        name: string;
        price: number;
        durationMinutes?: number;
      };
  slotId:
    | string
    | {
        _id: string;
        date: string;
        startMinutes: number;
        endMinutes: number;
      };
  status: "pending" | "confirmed" | "cancelled" | "completed" | "rejected";
  price: number;
  notes?: string;
  createdAt: string;
}

export interface ApiListResponse<T> {
  success: boolean;
  data: T[];
  total?: number;
  page?: number;
  limit?: number;
}

export interface ApiItemResponse<T> {
  success: boolean;
  data: T;
}
