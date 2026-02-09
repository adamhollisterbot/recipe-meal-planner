import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { InventoryItem } from '../types/inventory';
import { storage, STORAGE_KEYS } from '../services/storage';
import { v4 as uuid } from 'uuid';

interface InventoryContextValue {
  items: InventoryItem[];
  addItem: (item: Omit<InventoryItem, 'id' | 'addedAt'>) => void;
  removeItem: (id: string) => void;
  updateItem: (id: string, updates: Partial<InventoryItem>) => void;
  clearAll: () => void;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InventoryItem[]>([]);

  // Hydrate from storage
  useEffect(() => {
    const hydrate = async () => {
      const stored = await storage.get<any>(STORAGE_KEYS.INVENTORY);
      if (stored && stored.items) {
        setItems(stored.items);
      }
    };
    hydrate();
  }, []);

  // Persist items
  useEffect(() => {
    if (items.length > 0) {
      storage.set(STORAGE_KEYS.INVENTORY, {
        version: 1,
        items,
      });
    }
  }, [items]);

  const addItem = useCallback((item: Omit<InventoryItem, 'id' | 'addedAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: uuid(),
      addedAt: Date.now(),
    };
    setItems(prev => [...prev, newItem]);
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
  }, []);

  const updateItem = useCallback((id: string, updates: Partial<InventoryItem>) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  }, []);

  const clearAll = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <InventoryContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateItem,
      clearAll,
    }}>
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within InventoryProvider');
  }
  return context;
}
