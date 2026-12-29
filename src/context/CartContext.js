"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  useCallback,
  useSyncExternalStore,
} from "react";

const STORAGE_KEY = "loopora_bag_v1";
const EMPTY_ITEMS = [];

const CartContext = createContext(null);

let cachedRaw = null;
let cachedItems = EMPTY_ITEMS;
const listeners = new Set();

function emitCartChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCart(listener) {
  listeners.add(listener);
  const handleStorage = (e) => {
    if (e.key === STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getCartSnapshot() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedItems;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_ITEMS;
      return cachedItems;
    }
    const parsed = JSON.parse(raw);
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_ITEMS;
    return cachedItems;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerCartSnapshot() {
  return EMPTY_ITEMS;
}

function writeCartStorage(nextItems) {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedItems = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  emitCartChange();
}

export function CartProvider({ children }) {
  const items = useSyncExternalStore(
    subscribeCart,
    getCartSnapshot,
    getServerCartSnapshot
  );
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback(
    (product, { quantity = 1, selectedColor = "" } = {}) => {
      const prev = getCartSnapshot();
      const key = `${product.id}::${selectedColor}`;
      const existing = prev.find((entry) => entry.key === key);
      const next = existing
        ? prev.map((entry) =>
            entry.key === key
              ? { ...entry, quantity: Math.min(25, entry.quantity + quantity) }
              : entry
          )
        : [
            ...prev,
            {
              key,
              productId: product.id,
              title: product.title,
              slug: product.slug,
              price: Number(product.price) || 0,
              imageUrl: product.images?.[0]?.url || "",
              selectedColor,
              status: product.status,
              quantity: Math.max(1, Math.min(25, quantity)),
            },
          ];
      writeCartStorage(next);
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((key, quantity) => {
    const prev = getCartSnapshot();
    const next =
      quantity <= 0
        ? prev.filter((entry) => entry.key !== key)
        : prev.map((entry) =>
            entry.key === key
              ? { ...entry, quantity: Math.min(25, quantity) }
              : entry
          );
    writeCartStorage(next);
  }, []);

  const removeItem = useCallback((key) => {
    const prev = getCartSnapshot();
    writeCartStorage(prev.filter((entry) => entry.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage(EMPTY_ITEMS);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      hydrated,
      isOpen,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      items,
      hydrated,
      isOpen,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      openCart,
      closeCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
