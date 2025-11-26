// CartContext for global cart state management
'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem } from '@/types/CartItem';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Persist cart in localStorage - only run after hydration to prevent mismatch
  useEffect(() => {
    try {
      const stored = localStorage.getItem('cart');
      if (stored) {
        const parsedItems = JSON.parse(stored);
        console.log('Loaded cart from localStorage:', parsedItems);
        setCartItems(parsedItems);
      }
      setIsHydrated(true);
    } catch (error) {
      console.error('Error loading cart from localStorage:', error);
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    // Only save to localStorage after initial hydration to prevent SSR mismatch
    if (isHydrated) {
      try {
        console.log('Saving cart to localStorage:', cartItems);
        localStorage.setItem('cart', JSON.stringify(cartItems));
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }
    }
  }, [cartItems, isHydrated]);

  const addToCart = (item: CartItem) => {
    console.log('Add to Cart called:', item);
    try {
      setCartItems((prev) => {
        console.log('Previous cart items:', prev);
        const existing = prev.find((ci) => ci.id === item.id);
        if (existing) {
          console.log('Item exists, updating quantity');
          const updated = prev.map((ci) =>
            ci.id === item.id ? { ...ci, quantity: ci.quantity + item.quantity } : ci,
          );
          console.log('Updated cart items:', updated);
          return updated;
        }
        console.log('New item, adding to cart');
        const newCart = [...prev, item];
        console.log('New cart items:', newCart);
        return newCart;
      });
    } catch (error) {
      console.error('Error in addToCart:', error);
    }
  };

  const removeFromCart = (id: number) => {
    setCartItems((prev) => prev.filter((ci) => ci.id !== id));
  };

  const updateQuantity = (id: number, quantity: number) => {
    setCartItems((prev) =>
      quantity > 0
        ? prev.map((ci) => (ci.id === id ? { ...ci, quantity } : ci))
        : prev.filter((ci) => ci.id !== id),
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, removeFromCart, updateQuantity, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}
