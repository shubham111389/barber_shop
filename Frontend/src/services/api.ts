import type {
  ApiItemResponse,
  ApiListResponse,
  AuthResponse,
  Barber,
  Booking,
  Service,
  Shop,
  Slot,
} from "@/types/api";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "barber-shop-token";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = RequestInit & {
  params?: Record<string, string | number | undefined | null>;
};

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return API_BASE_URL.startsWith("http")
    ? url.toString()
    : `${url.pathname}${url.search}`;
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestOptions = {}) {
  const token = getStoredToken();
  const response = await fetch(buildUrl(path, options.params), {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      (data as { message?: string }).message || response.statusText || "Request failed",
      response.status,
    );
  }

  return data as T;
}

export const authApi = {
  login(payload: { email: string; password: string }) {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  register(payload: { name: string; email: string; phone: string; password: string; role?: string }) {
    return request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};

export const shopsApi = {
  list(params?: { search?: string; city?: string; page?: number; limit?: number }) {
    return request<ApiListResponse<Shop>>("/shops", { method: "GET", params });
  },
  detail(shopId: string) {
    return request<ApiItemResponse<Shop>>(`/shops/${shopId}`, { method: "GET" });
  },
  services(shopId: string) {
    return request<ApiListResponse<Service>>(`/services/${shopId}`, { method: "GET" });
  },
  barbers(shopId: string) {
    return request<ApiListResponse<Barber>>(`/barbers/${shopId}`, { method: "GET" });
  },
  slots(shopId: string, params: { date: string; barberId?: string }) {
    return request<ApiListResponse<Slot>>(`/slots/${shopId}`, { method: "GET", params });
  },
};

export const bookingsApi = {
  create(payload: { slotId: string; serviceId: string; notes?: string }) {
    return request<ApiItemResponse<Booking>>("/bookings", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  listUser(params?: { status?: string; page?: number; limit?: number }) {
    return request<ApiListResponse<Booking>>("/bookings/user", {
      method: "GET",
      params,
    });
  },
  cancel(bookingId: string) {
    return request<ApiItemResponse<Booking>>(`/bookings/${bookingId}`, {
      method: "PUT",
      body: JSON.stringify({ action: "cancel" }),
    });
  },
  reschedule(bookingId: string, payload: { newSlotId: string; serviceId?: string }) {
    return request<ApiItemResponse<Booking>>(`/bookings/${bookingId}`, {
      method: "PUT",
      body: JSON.stringify({ action: "reschedule", ...payload }),
    });
  },
};

export { TOKEN_KEY };
