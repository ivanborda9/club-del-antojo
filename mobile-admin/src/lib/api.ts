import { API_URL, assertApiUrlConfigured } from "./config";
import type { AdminRole, Order, OrderWithItems } from "./types";
import type { OrderStatus } from "./orderStatus";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {}
): Promise<T> {
  assertApiUrlConfigured();
  const res = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError((data as { error?: string })?.error ?? "Error de red.", res.status);
  }
  return data as T;
}

export function login(password: string): Promise<{ token: string; role: AdminRole }> {
  return request("/api/admin/mobile/login", { method: "POST", body: { password } });
}

export function fetchOrders(token: string, status?: string): Promise<Order[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  return request<{ orders: Order[] }>(`/api/admin/mobile/orders${query}`, { token }).then(
    (data) => data.orders
  );
}

export function fetchOrder(token: string, id: string): Promise<OrderWithItems> {
  return request(`/api/admin/mobile/orders/${encodeURIComponent(id)}`, { token });
}

export function updateOrderStatus(
  token: string,
  id: string,
  status: OrderStatus
): Promise<void> {
  return request(`/api/admin/mobile/orders/${encodeURIComponent(id)}/status`, {
    method: "POST",
    token,
    body: { status },
  });
}

export function registerPushToken(token: string, expoPushToken: string): Promise<void> {
  return request("/api/admin/mobile/push-token", {
    method: "POST",
    token,
    body: { token: expoPushToken },
  });
}
