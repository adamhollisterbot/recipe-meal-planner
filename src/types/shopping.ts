import { ShoppingCategory } from '../constants/categories';

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category: ShoppingCategory;
  recipeIds: number[];
  inInventory: number;
  needed: number;
  isManual: boolean;
  checked?: boolean;
}

export interface ShoppingListStorage {
  version: number;
  generatedAt: number;
  forWeek: string;
  items: ShoppingItem[];
}

export interface CheckedItemsStorage {
  [itemId: string]: boolean;
}
