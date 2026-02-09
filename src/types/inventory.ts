import { ShoppingCategory } from '../constants/categories';

export type StorageLocation = 'fridge' | 'freezer' | 'pantry';

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: ShoppingCategory;
  expirationDate: string | null;
  addedAt: number;
  location: StorageLocation;
}

export interface InventoryStorage {
  version: number;
  items: InventoryItem[];
}
