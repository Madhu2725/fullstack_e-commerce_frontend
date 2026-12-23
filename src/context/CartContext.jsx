import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import api from "../services/api";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [cart, setCart] = useState({ items: [], totalPrice: 0 });
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart({ items: [], totalPrice: 0 });
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get("/cart");
      setCart(data.cart);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshCart().catch((error) => console.error("Could not load cart:", error));
  }, [refreshCart]);

  async function addItem(productId, quantity = 1) {
    const { data } = await api.post("/cart", { productId, quantity });
    setCart(data.cart);
    return data.cart;
  }

  async function setQuantity(productId, quantity) {
    const { data } = await api.put(`/cart/${productId}`, { quantity });
    setCart(data.cart);
    return data.cart;
  }

  async function removeItem(productId) {
    const { data } = await api.delete(`/cart/${productId}`);
    setCart(data.cart);
    return data.cart;
  }

  const itemCount = cart.items.reduce((total, item) => total + item.quantity, 0);
  const value = useMemo(
    () => ({ cart, itemCount, loading, refreshCart, addItem, setQuantity, removeItem }),
    [cart, itemCount, loading, refreshCart]
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
