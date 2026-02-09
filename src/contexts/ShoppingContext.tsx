import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { ShoppingItem } from '../types/shopping';
import { storage, STORAGE_KEYS } from '../services/storage';
import { v4 as uuid } from 'uuid';
import { ShoppingCategory } from '../constants/categories';

interface ShoppingContextValue {
  items: ShoppingItem[];
  checkedItems: Set<string>;
  setItems: (items: ShoppingItem[]) => void;
  addItem: (item: Omit<ShoppingItem, 'id' | 'isManual'>) => void;
  removeItem: (id: string) => void;
  toggleChecked: (id: string) => void;
  clearChecked: () => void;
  clearAll: () => void;
}

const ShoppingContext = createContext<ShoppingContextValue | null>(null);

export function ShoppingProvider({ children }: { children: ReactNode }) {
  const [items, setItemsState] = useState<ShoppingItem[]>([]);
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  // Hydrate from storage
  useEffect(() => {
    const hydrate = async () => {
      const stored = await storage.get<any>(STORAGE_KEYS.SHOPPING_LIST);
      if (stored && stored.items) {
        setItemsState(stored.items);
      }

      const checked = await storage.get<Record<string, boolean>>(STORAGE_KEYS.SHOPPING_CHECKED);
      if (checked) {
        setCheckedItems(new Set(Object.keys(checked).filter(k => checked[k])));
      }
    };
    hydrate();
  }, []);

  // Persist items
  useEffect(() => {
    if (items.length > 0) {
      storage.set(STORAGE_KEYS.SHOPPING_LIST, {
        version: 1,
        generatedAt: Date.now(),
        forWeek: '',
        items,
      });
    }
  }, [items]);

  // Persist checked state
  useEffect(() => {
    const checked: Record<string, boolean> = {};
    checkedItems.forEach(id => {
      checked[id] = true;
    });
    storage.set(STORAGE_KEYS.SHOPPING_CHECKED, checked);
  }, [checkedItems]);

  const setItems = useCallback((newItems: ShoppingItem[]) => {
    setItemsState(newItems);
  }, []);

  const addItem = useCallback((item: Omit<ShoppingItem, 'id' | 'isManual'>) => {
    const newItem: ShoppingItem = {
      ...item,
      id: uuid(),
      isManual: true,
    };
    setItemsState(prev => [...prev, newItem]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItemsState(prev => prev.filter(item => item.id !== id));
    setCheckedItems(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const toggleChecked = useCallback((id: string) => {
    setCheckedItems(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const clearChecked = useCallback(() => {
    setItemsState(prev => prev.filter(item => !checkedItems.has(item.id)));
    setCheckedItems(new Set());
  }, [checkedItems]);

  const clearAll = useCallback(() => {
    setItemsState([]);
    setCheckedItems(new Set());
  }, []);

  return (
    <ShoppingContext.Provider value={{
      items,
      checkedItems,
      setItems,
      addItem,
      removeItem,
      toggleChecked,
      clearChecked,
      clearAll,
    }}>
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  const context = useContext(ShoppingContext);
  if (!context) {
    throw new Error('useShopping must be used within ShoppingProvider');
  }
  return context;
}
