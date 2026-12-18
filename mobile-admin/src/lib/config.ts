// URL de la tienda (donde vive la API). Se configura en .env — ver
// .env.example. Sin barra final.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, "");

export function assertApiUrlConfigured(): void {
  if (!API_URL) {
    throw new Error(
      "Falta configurar EXPO_PUBLIC_API_URL (ver .env.example) con la URL de la tienda."
    );
  }
}
