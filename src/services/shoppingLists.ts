import { supabase } from "../lib/supabase";
import type { Json } from "../lib/database.types";
import type { ListColor, ShoppingItem, ShoppingList, ShoppingListShare } from "../types";
import { isListColor } from "../utils/listColors";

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

function parseList(list: {
  id: string;
  user_id: string;
  name: string;
  items: Json;
  color: string;
  created_at: string;
}): ShoppingList {
  if (!isListColor(list.color)) {
    throw new Error("Otrzymany kolor listy jest nieprawidłowy.");
  }

  return { ...list, items: parseItems(list.items), color: list.color };
}

function serializeItems(items: ShoppingItem[]): Json[] {
  return items.map(({ id, text, checked }) => ({ id, text, checked }));
}

export async function getShoppingLists(): Promise<ShoppingList[]> {
  const { data, error } = await supabase
    .from("shopping_lists")
    .select("id,user_id,name,items,color,created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(parseList);
}

export async function createShoppingList(
  name: string,
  items: ShoppingItem[],
  color: ListColor
): Promise<ShoppingList> {
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!userData.user) {
    throw new Error("Zaloguj się ponownie, aby utworzyć listę.");
  }

  const { data, error } = await supabase
    .from("shopping_lists")
    .insert({
      user_id: userData.user.id,
      name,
      items: serializeItems(items),
      color
    }, { defaultToNull: false })
    .select("id,user_id,name,items,color,created_at")
    .single();

  if (error) throw error;
  return parseList(data);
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
  const { error } = await supabase
    .from("shopping_lists")
    .update({ items: serializeItems(items) })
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

export async function getListShares(listId: string): Promise<ShoppingListShare[]> {
  const { data, error } = await supabase
    .from("shopping_list_shares")
    .select("id,shopping_list_id,email,list_name,invited_by,accepted_by,accepted_at,created_at")
    .eq("shopping_list_id", listId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getPendingListInvitations(email: string): Promise<ShoppingListShare[]> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new Error("Do wyświetlenia zaproszeń potrzebny jest adres e-mail konta.");
  }

  const { data, error } = await supabase
    .from("shopping_list_shares")
    .select("id,shopping_list_id,email,list_name,invited_by,accepted_by,accepted_at,created_at")
    .eq("email", normalizedEmail)
    .is("accepted_by", null)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function inviteToList(
  listId: string,
  listName: string,
  email: string
): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) throw new Error("Wpisz adres e-mail zapraszanej osoby.");

  const { error } = await supabase.from("shopping_list_shares").insert({
    shopping_list_id: listId,
    list_name: listName,
    email: normalizedEmail
  });

  if (error) throw error;
}

export async function acceptListInvitation(invitationId: string): Promise<void> {
  const { error } = await supabase.rpc("accept_shopping_list_invitation", {
    p_invitation_id: invitationId
  });

  if (error) throw error;
}

export async function removeListShare(shareId: string): Promise<void> {
  const { error } = await supabase
    .from("shopping_list_shares")
    .delete()
    .eq("id", shareId);

  if (error) throw error;
}
