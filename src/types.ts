export interface ShoppingItem {
  id: string;
  text: string;
  checked: boolean;
}

export interface ShoppingList {
  id: string;
  user_id: string;
  name: string;
  items: ShoppingItem[];
  color: ListColor;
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

export type ListColor = "sage" | "peach" | "ocean" | "lavender" | "rose" | "lemon";

export interface NoticeState {
  message: string;
  isError: boolean;
}
