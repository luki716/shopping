import { supabase } from "../lib/supabase";
import type { Json } from "../lib/database.types";
import type { ShoppingItem, ShoppingList } from "../types";

function parseItems(value: Json): ShoppingItem[] {
  if (!Array.isArray(value)) {
    throw new Error("Otrzymane dane list są nieprawidłowe.");
  }

  return value.map((item) => {
    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item) ||
      typeof item.id !== "string" ||
      typeof item.text !== "string" ||
      typeof item.checked !== "boolean"
    ) {
      throw new Error("Otrzymane dane produktu są nieprawidłowe.");
    }

    return { id: item.id, text: item.text, checked: item.checked };
  });
}

export async function getShoppingLists(): Promise<ShoppingList[]> {
  const { data, error } = await supabase
    .from("shopping_lists")
    .select("id,name,items,created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map((list) => ({ ...list, items: parseItems(list.items) }));
}

export async function createShoppingList(name: string): Promise<ShoppingList> {
  const { data, error } = await supabase
    .from("shopping_lists")
    .insert({ name, items: [] })
    .select("id,name,items,created_at")
    .single();

  if (error) throw error;
  return { ...data, items: parseItems(data.items) };
}

export async function renameShoppingList(id: string, name: string): Promise<void> {
  const { error } = await supabase
    .from("shopping_lists")
    .update({ name })
    .eq("id", id);

  if (error) throw error;
}

export async function saveShoppingListItems(
  id: string,
  items: ShoppingItem[]
): Promise<void> {
  const jsonItems: Json[] = items.map(({ id: itemId, text, checked }) => ({
    id: itemId,
    text,
    checked
  }));
  const { error } = await supabase
    .from("shopping_lists")
    .update({ items: jsonItems })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteShoppingList(id: string): Promise<void> {
  const { error } = await supabase
    .from("shopping_lists")
    .delete()
    .eq("id", id);

  if (error) throw error;
}
