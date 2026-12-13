"use server";

import { revalidatePath } from "next/cache";
import {
  createShippingRate,
  deleteShippingRate,
  setDefaultShippingPrice,
  updateShippingRate,
  type ShippingRateInput,
} from "@/lib/db/queries";

export async function setDefaultShippingPriceAction(formData: FormData): Promise<void> {
  const price = Number(formData.get("price"));
  if (!Number.isFinite(price) || price < 0) return;
  await setDefaultShippingPrice(price);
  revalidatePath("/admin/envios");
}

// El cálculo de envío ya no usa distancia (ver shippingCalculator.ts), pero
// la columna sigue siendo NOT NULL en la base — se manda siempre este
// valor fijo, sin pedírselo al admin.
const UNUSED_MAX_DISTANCE_KM = 999999;

function parseShippingRateForm(formData: FormData): ShippingRateInput | null {
  const label = String(formData.get("label") ?? "").trim();
  const days = formData.getAll("day").map(String);
  const startTime = String(formData.get("startTime") ?? "");
  const endTime = String(formData.get("endTime") ?? "");
  const price = Number(formData.get("price"));
  const active = formData.get("active") === "on";

  if (!label || days.length === 0 || !startTime || !endTime) return null;
  if (!Number.isFinite(price) || price < 0) return null;

  return {
    label,
    daysOfWeek: days.join(","),
    startTime,
    endTime,
    maxDistanceKm: UNUSED_MAX_DISTANCE_KM,
    price,
    active,
  };
}

export async function addShippingRateAction(formData: FormData): Promise<void> {
  const parsed = parseShippingRateForm(formData);
  if (!parsed) return;
  await createShippingRate(parsed);
  revalidatePath("/admin/envios");
}

export async function updateShippingRateAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const parsed = parseShippingRateForm(formData);
  if (!parsed) return;
  await updateShippingRate(id, parsed);
  revalidatePath("/admin/envios");
}

export async function deleteShippingRateAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteShippingRate(id);
  revalidatePath("/admin/envios");
}
