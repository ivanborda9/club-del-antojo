"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";

// Vacía el carrito al entrar a la página de éxito del checkout (el pedido
// ya quedó confirmado del lado del servidor).
export function ClearCart() {
  const { clear } = useCart();

  useEffect(() => {
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
