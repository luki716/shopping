import { supabase } from "../lib/supabase";
import type { Json } from "../lib/database.types";
import type {
  ListColor,
  SavedContact,
  ShoppingItem,
  ShoppingList,
  ShoppingListShare
} from "../types";
import { getDefaultGradientStart, isListColor } from "../utils/listColors";

function parseItems(value: Json): ShoppingItem[] {
  if (!Array.isArray(value)) {
    throw new Error("Otrzymane dane list są nieprawidłowe.");
  }

  return value.map((item) => {
    const quantity = typeof item === "object" && item !== null && !Array.isArray(item) &&
      "quantity" in item
      ? item.quantity
      : 1;
    const addedBy = typeof item === "object" && item !== null && !Array.isArray(item) &&
      "addedBy" in item
      ? item.addedBy
      : undefined;

    if (
      typeof item !== "object" ||
      item === null ||
      Array.isArray(item) ||
      typeof item.id !== "string" ||
      typeof item.text !== "string" ||
      typeof item.checked !== "boolean" ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      (addedBy !== undefined && typeof addedBy !== "string")
    ) {
      throw new Error("Otrzymane dane produktu są nieprawidłowe.");
    }

    return {
      id: item.id,
      text: item.text,
      checked: item.checked,
      quantity,
      ...(typeof addedBy === "string" ? { addedBy } : {})
    };
  });
}

function parseList(list: {
  id: string;
  user_id: string;
  name: string;
  items: Json;
  color: string;
  gradient_start_color: string | null;
  created_at: string;
}): ShoppingList {
  if (!isListColor(list.color)) {
    throw new Error("Otrzymany kolor listy jest nieprawidłowy.");
  }
  if (list.gradient_start_color !== null && !isListColor(list.gradient_start_color)) {
    throw new Error("Otrzymany kolor gradientu listy jest nieprawidłowy.");
  }

  return {
    id: list.id,
    user_id: list.user_id,
    name: list.name,
    items: parseItems(list.items),
    color: list.color,
    gradientStartColor: list.gradient_start_color ?? getDefaultGradientStart(list.color),
    created_at: list.created_at
  };
}

function serializeItems(items: ShoppingItem[]): Json[] {
  return items.map(({ id, text, checked, quantity, addedBy }) => ({
    id,
    text,
    checked,
    quantity,
    ...(addedBy !== undefined ? { addedBy } : {})
  }));
}

export async function getShoppingLists(): Promise<ShoppingList[]> {
  const { data, error } = await supabase
    .from("shopping_lists")
    .select("id,user_id,name,items,color,gradient_start_color,created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data.map(parseList);
}

export async function createShoppingList(
  name: string,
  items: ShoppingItem[],
  startColor: ListColor,
  endColor: ListColor
): Promise<ShoppingList> {
  const { data, error } = await supabase
    .rpc("create_shopping_list", {
      p_name: name,
      p_items: serializeItems(items),
      p_color: endColor,
      p_gradient_start_color: startColor
    })
    .single();

  if (error) throw error;
  return parseList(data);
}

export async function updateShoppingList(
  id: string,
  name: string,
  items: ShoppingItem[],
  startColor: ListColor,
  endColor: ListColor
): Promise<void> {
  const { error } = await supabase
    .from("shopping_lists")
    .update({
      name,
      items: serializeItems(items),
      color: endColor,
      gradient_start_color: startColor
    })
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

export async function getSavedContacts(): Promise<SavedContact[]> {
  const { data, error } = await supabase
    .from("shopping_list_contacts")
    .select("id,user_id,name,email,position,created_at")
    .order("position", { ascending: true })
    .order("name", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createContact(name: string, email: string): Promise<SavedContact> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedName) throw new Error("Wpisz nazwę kontaktu.");
  if (!normalizedEmail) throw new Error("Wpisz adres e-mail kontaktu.");

  const { data: lastContact, error: positionError } = await supabase
    .from("shopping_list_contacts")
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (positionError) throw positionError;

  const { data, error } = await supabase
    .from("shopping_list_contacts")
    .insert({
      name: normalizedName,
      email: normalizedEmail,
      position: (lastContact?.position ?? -1) + 1
    })
    .select("id,user_id,name,email,position,created_at")
    .single();

  if (error) throw error;
  return data;
}

export async function updateContact(
  contactId: string,
  name: string,
  email: string
): Promise<SavedContact> {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedName) throw new Error("Wpisz nazwę kontaktu.");
  if (!normalizedEmail) throw new Error("Wpisz adres e-mail kontaktu.");

  const { data, error } = await supabase
    .from("shopping_list_contacts")
    .update({ name: normalizedName, email: normalizedEmail })
    .eq("id", contactId)
    .select("id,user_id,name,email,position,created_at")
    .single();

  if (error) throw error;
  return data;
}

export async function reorderContacts(contacts: SavedContact[]): Promise<void> {
  if (!contacts.length) return;

  const { error } = await supabase
    .from("shopping_list_contacts")
    .upsert(
      contacts.map((contact, position) => ({ ...contact, position })),
      { onConflict: "id" }
    );

  if (error) throw error;
}

export async function deleteContact(contactId: string): Promise<void> {
  const { error } = await supabase
    .from("shopping_list_contacts")
    .delete()
    .eq("id", contactId);

  if (error) throw error;
}
