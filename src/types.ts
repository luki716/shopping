export interface ShoppingItem {
  id: string;
  text: string;
  checked: boolean;
  quantity: number;
  addedBy?: string;
}

export interface ShoppingList {
  id: string;
  user_id: string;
  name: string;
  items: ShoppingItem[];
  color: ListColor;
  gradientStartColor: ListColor;
  created_at: string;
}

export interface ShoppingListShare {
  id: string;
  shopping_list_id: string;
  email: string;
  list_name: string;
  invited_by: string;
  accepted_by: string | null;
  accepted_at: string | null;
  created_at: string;
}

export interface SavedContact {
  id: string;
  user_id: string;
  name: string;
  email: string;
  position: number;
  created_at: string;
}

export type ListColor = string;

export interface NoticeState {
  message: string;
  isError: boolean;
}
