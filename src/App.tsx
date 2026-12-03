import { Show, createSignal, onSettled } from "solid-js";
import type { Session } from "@supabase/supabase-js";
import AppHeader from "./components/AppHeader";
import AuthPanel from "./components/AuthPanel";
import Notice from "./components/Notice";
import RenameListDialog from "./components/RenameListDialog";
import ShoppingListDetail from "./components/ShoppingListDetail";
import ShoppingListsView from "./components/ShoppingListsView";
import { supabase } from "./lib/supabase";
import {
  createShoppingList,
  deleteShoppingList,
  getShoppingLists,
  renameShoppingList,
  saveShoppingListItems
} from "./services/shoppingLists";
import type { NoticeState, ShoppingItem, ShoppingList } from "./types";
import { getErrorMessage } from "./utils/format";

const emptyNotice: NoticeState = { message: "", isError: false };

export default function App() {
  const [session, setSession] = createSignal<Session | null>(null);
  const [lists, setLists] = createSignal<ShoppingList[]>([]);
  const [selectedListId, setSelectedListId] = createSignal<string | null>(null);
  const [editingList, setEditingList] = createSignal<ShoppingList | null>(null);
  const [authNotice, setAuthNotice] = createSignal<NoticeState>(emptyNotice);
  const [appNotice, setAppNotice] = createSignal<NoticeState>(emptyNotice);
  const [loading, setLoading] = createSignal(true);
  const [signingIn, setSigningIn] = createSignal(false);
  const [creating, setCreating] = createSignal(false);
  const saveQueues = new Map<string, Promise<void>>();

  const selectedList = () => lists().find((list) => list.id === selectedListId()) ?? null;

  function setAuthMessage(message: string, isError = false) {
    setAuthNotice({ message, isError });
  }

  function setAppMessage(message: string, isError = false) {
    setAppNotice({ message, isError });
  }

  async function loadLists() {
    setAppMessage("Wczytywanie list…");
    try {
      setLists(await getShoppingLists());
      setAppMessage("");
    } catch (error) {
      setAppMessage(getErrorMessage(error), true);
    }
  }

  onSettled(() => {
    void (async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (data.session) {
          setSession(data.session);
          await loadLists();
        }
      } catch (error) {
        setSession(null);
        setAuthMessage(getErrorMessage(error), true);
      } finally {
        setLoading(false);
      }
    })();
  });

  async function signIn() {
    setSigningIn(true);
    setAuthMessage("Przekierowuję do Google…");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.href.split(/[?#]/)[0] }
      });
      if (error) throw error;
    } catch (error) {
      setAuthMessage(getErrorMessage(error), true);
      setSigningIn(false);
    }
  }

  async function signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setSession(null);
      setLists([]);
      setSelectedListId(null);
      setEditingList(null);
      setAuthMessage("Wylogowano.");
    } catch (error) {
      setAppMessage(`Nie udało się wylogować: ${getErrorMessage(error)}`, true);
    }
  }

  async function addList(name: string): Promise<boolean> {
    setCreating(true);
    setAppMessage("Tworzenie listy…");
    try {
      const list = await createShoppingList(name);
      setLists((current) => [list, ...current]);
      setAppMessage("Lista została utworzona.");
      return true;
    } catch (error) {
      setAppMessage(getErrorMessage(error), true);
      return false;
    } finally {
      setCreating(false);
    }
  }

  async function renameList(id: string, name: string): Promise<string | null> {
    try {
      await renameShoppingList(id, name);
      setLists((current) =>
        current.map((list) => list.id === id ? { ...list, name } : list)
      );
      setAppMessage("Nazwa listy została zmieniona.");
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function persistItems(listId: string) {
    const previous = saveQueues.get(listId) ?? Promise.resolve();
    const operation = previous.catch(() => undefined).then(async () => {
      const list = lists().find((entry) => entry.id === listId);
      if (list) await saveShoppingListItems(listId, list.items);
    });
    saveQueues.set(listId, operation);

    try {
      await operation;
      setAppMessage("Zmiany zapisane.");
    } catch (error) {
      setAppMessage(`Nie udało się zapisać zmian: ${getErrorMessage(error)}`, true);
    } finally {
      if (saveQueues.get(listId) === operation) saveQueues.delete(listId);
    }
  }

  function updateItems(listId: string, update: (items: ShoppingItem[]) => ShoppingItem[]) {
    setLists((current) =>
      current.map((list) =>
        list.id === listId ? { ...list, items: update(list.items) } : list
      )
    );
    void persistItems(listId);
  }

  function addItem(text: string) {
    const listId = selectedListId();
    if (!listId) return;

    updateItems(listId, (items) => [
      ...items,
      { id: crypto.randomUUID(), text, checked: false }
    ]);
  }

  function toggleItem(itemId: string, checked: boolean) {
    const listId = selectedListId();
    if (!listId) return;

    updateItems(listId, (items) =>
      items.map((item) => item.id === itemId ? { ...item, checked } : item)
    );
  }

  function removeItem(itemId: string) {
    const listId = selectedListId();
    if (!listId) return;

    updateItems(listId, (items) => items.filter((item) => item.id !== itemId));
  }

  async function removeList(id: string) {
    if (!window.confirm("Czy na pewno chcesz usunąć tę listę?")) return;
    try {
      await deleteShoppingList(id);
      setLists((current) => current.filter((list) => list.id !== id));
      if (selectedListId() === id) setSelectedListId(null);
      setAppMessage("Lista została usunięta.");
    } catch (error) {
      setAppMessage(`Nie udało się usunąć listy: ${getErrorMessage(error)}`, true);
    }
  }

  return (
    <main class="shell">
      <p class="brand">Prosto do koszyka</p>
      <h1>Lista zakupów</h1>
      <p class="intro">Zaloguj się, aby tworzyć i odhaczać swoje listy na każdym urządzeniu.</p>

      <Show
        when={!loading()}
        fallback={<section class="panel"><p class="panel-copy">Wczytywanie aplikacji…</p></section>}
      >
        <Show
          when={session()}
          fallback={<AuthPanel notice={authNotice()} busy={signingIn()} onSignIn={signIn} />}
        >
          <section aria-label="Twoje listy zakupów">
            <AppHeader email={session()?.user.email ?? ""} onLogout={signOut} />
            <Show
              when={selectedList()}
              fallback={
                <ShoppingListsView
                  lists={lists()}
                  creating={creating()}
                  onCreate={addList}
                  onOpen={setSelectedListId}
                  onRename={setEditingList}
                  onDelete={(id) => void removeList(id)}
                />
              }
            >
              {(list) => (
                <ShoppingListDetail
                  list={list()}
                  onBack={() => setSelectedListId(null)}
                  onAddItem={addItem}
                  onToggleItem={toggleItem}
                  onRemoveItem={removeItem}
                />
              )}
            </Show>
            <Notice message={appNotice().message} isError={appNotice().isError} />
            <Show when={editingList()}>
              {(list) => (
                <RenameListDialog
                  list={list()}
                  onSave={renameList}
                  onClose={() => setEditingList(null)}
                />
              )}
            </Show>
          </section>
        </Show>
      </Show>
    </main>
  );
}
