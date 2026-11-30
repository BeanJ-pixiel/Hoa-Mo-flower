import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext(null);
export const useCart = () => useContext(CartContext);

const CART_KEY = "cart";
const MAX_PER_ITEM = 99;

function readSavedCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Giỏ hàng lưu trong LocalStorage (khoá "cart").
export function CartProvider({ children }) {
  const [items, setItems] = useState(readSavedCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      /* LocalStorage đầy hoặc bị chặn: bỏ qua, giỏ vẫn hoạt động trong phiên này */
    }
  }, [items]);

  // Thêm sản phẩm vào giỏ. Trả về { ok, message } để giao diện hiển thị.
  function addItem(product, quantity = 1) {
    const qty = Math.max(parseInt(quantity, 10) || 1, 1);
    const stock = Number(product.stock) || 0;
    if (stock <= 0) return { ok: false, message: "Sản phẩm đã hết hàng." };

    const limit = Math.min(stock, MAX_PER_ITEM);
    const existing = items.find((i) => i.id === product._id);
    const current = existing ? existing.quantity : 0;
    if (current >= limit)
      return {
        ok: false,
        message: "Giỏ hàng đã có tối đa số lượng còn trong kho.",
      };

    const nextQty = Math.min(current + qty, limit);
    const added = nextQty - current;
    const item = {
      id: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock,
      quantity: nextQty,
    };
    setItems(
      existing
        ? items.map((i) => (i.id === product._id ? item : i))
        : [...items, item],
    );

    return {
      ok: true,
      message:
        added < qty
          ? `Đã thêm ${added} sản phẩm (đạt tối đa số lượng còn trong kho).`
          : `Đã thêm ${added} sản phẩm vào giỏ hàng.`,
    };
  }

  function updateQuantity(id, quantity) {
    setItems(
      items.map((i) =>
        i.id === id
          ? {
              ...i,
              quantity: Math.min(
                Math.max(quantity, 1),
                Math.min(i.stock, MAX_PER_ITEM),
              ),
            }
          : i,
      ),
    );
  }

  const removeItem = (id) => setItems(items.filter((i) => i.id !== id));
  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.quantity * i.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        totalCount,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
