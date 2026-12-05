import { Show, createSignal, onSettled } from "solid-js";
import type { Session } from "@supabase/supabase-js";
import AppHeader from "./components/AppHeader";
import AuthPanel from "./components/AuthPanel";
import ConfirmDeleteListDialog from "./components/ConfirmDeleteListDialog";
import CreateListDialog from "./components/CreateListDialog";
import EditListDialog from "./components/EditListDialog";
import Notice from "./components/Notice";
import SavedContactsDialog from "./components/SavedContactsDialog";
import ShareListDialog from "./components/ShareListDialog";
import ShoppingListDetail from "./components/ShoppingListDetail";
import ShoppingListsView from "./components/ShoppingListsView";
import { supabase } from "./lib/supabase";
import {
  acceptListInvitation,
  createShoppingList,
  createContact as createSavedContact,
  deleteContact,
  deleteShoppingList,
  getPendingListInvitations,
  getSavedContacts,
  getShoppingLists,
  inviteToList,
  removeListShare,
  reorderContacts as saveContactOrder,
  saveShoppingListItems,
  updateContact as updateSavedContact,
  updateShoppingList
} from "./services/shoppingLists";
import type {
  ListColor,
  NoticeState,
  SavedContact,
  ShoppingItem,
  ShoppingList,
  ShoppingListShare
} from "./types";
import { getErrorMessage } from "./utils/format";

const emptyNotice: NoticeState = { message: "", isError: false };

export default function App() {
  const [session, setSession] = createSignal<Session | null>(null);
  const [lists, setLists] = createSignal<ShoppingList[]>([]);
  const [contacts, setContacts] = createSignal<SavedContact[]>([]);
  const [invitations, setInvitations] = createSignal<ShoppingListShare[]>([]);
  const [selectedListId, setSelectedListId] = createSignal<string | null>(null);
  const [editingList, setEditingList] = createSignal<ShoppingList | null>(null);
  const [sharingList, setSharingList] = createSignal<ShoppingList | null>(null);
  const [pendingDeleteListId, setPendingDeleteListId] = createSignal<string | null>(null);
  const [createListOpen, setCreateListOpen] = createSignal(false);
  const [contactsDialogOpen, setContactsDialogOpen] = createSignal(false);
  const [authNotice, setAuthNotice] = createSignal<NoticeState>(emptyNotice);
  const [appNotice, setAppNotice] = createSignal<NoticeState>(emptyNotice);
  const [loading, setLoading] = createSignal(true);
  const [signingIn, setSigningIn] = createSignal(false);
  const saveQueues = new Map<string, Promise<void>>();

  const selectedList = () => lists().find((list) => list.id === selectedListId()) ?? null;

  function setAuthMessage(message: string, isError = false) {
    setAuthNotice({ message, isError });
  }

  function setAppMessage(message: string, isError = false) {
    setAppNotice({ message, isError });
  }

  function getCurrentAuthor(): string | undefined {
    const user = session()?.user;
    return user?.email ?? user?.id;
  }

  async function loadLists(userEmail: string | null = session()?.user.email ?? null) {
    setAppMessage("Wczytywanie list…");
    try {
      const [nextLists, nextInvitations] = await Promise.all([
        getShoppingLists(),
        userEmail ? getPendingListInvitations(userEmail) : Promise.resolve([])
      ]);
      setLists(nextLists);
      setInvitations(nextInvitations);
      try {
        setContacts(await getSavedContacts());
      } catch (error) {
        setContacts([]);
        setAppMessage(`Nie udało się wczytać kontaktów: ${getErrorMessage(error)}`, true);
        return;
      }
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
          await loadLists(data.session.user.email ?? null);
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
      setContacts([]);
      setInvitations([]);
      setSelectedListId(null);
      setEditingList(null);
      setSharingList(null);
      setContactsDialogOpen(false);
      setAuthMessage("Wylogowano.");
    } catch (error) {
      setAppMessage(`Nie udało się wylogować: ${getErrorMessage(error)}`, true);
    }
  }

  async function addList(
    name: string,
    items: ShoppingItem[],
    gradientStartColor: ListColor,
    color: ListColor
  ): Promise<string | null> {
    try {
      const author = getCurrentAuthor();
      const attributedItems = items.map((item) => ({
        ...item,
        ...(author ? { addedBy: author } : {})
      }));
      const list = await createShoppingList(
        name,
        attributedItems,
        gradientStartColor,
        color
      );
      setLists((current) => [list, ...current]);
      setAppMessage("Lista została utworzona.");
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function saveListDetails(
    id: string,
    name: string,
    items: ShoppingItem[],
    gradientStartColor: ListColor,
    color: ListColor
  ): Promise<string | null> {
    try {
      const previousSave = saveQueues.get(id);
      if (previousSave) await previousSave.catch(() => undefined);
      const existingItemIds = new Set(
        lists().find((list) => list.id === id)?.items.map((item) => item.id) ?? []
      );
      const author = getCurrentAuthor();
      const attributedItems = items.map((item) =>
        existingItemIds.has(item.id) || !author
          ? item
          : { ...item, addedBy: author }
      );
      await updateShoppingList(id, name, attributedItems, gradientStartColor, color);
      setLists((current) =>
        current.map((list) =>
          list.id === id
            ? { ...list, name, items: attributedItems, color, gradientStartColor }
            : list
        )
      );
      setAppMessage("Lista została zaktualizowana.");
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

  function toggleItem(itemId: string, checked: boolean) {
    const listId = selectedListId();
    if (!listId) return;

    updateItems(listId, (items) =>
      items.map((item) => item.id === itemId ? { ...item, checked } : item)
    );
  }

  async function removeList(id: string) {
    try {
      await deleteShoppingList(id);
      setLists((current) => current.filter((list) => list.id !== id));
      if (selectedListId() === id) setSelectedListId(null);
      setAppMessage("Lista została usunięta.");
    } catch (error) {
      setAppMessage(`Nie udało się usunąć listy: ${getErrorMessage(error)}`, true);
    }
  }

  async function acceptInvitation(invitation: ShoppingListShare) {
    try {
      await acceptListInvitation(invitation.id);
      await loadLists();
      setAppMessage(`Zaakceptowano zaproszenie do listy „${invitation.list_name}”.`);
    } catch (error) {
      setAppMessage(`Nie udało się zaakceptować zaproszenia: ${getErrorMessage(error)}`, true);
    }
  }

  async function declineInvitation(invitation: ShoppingListShare) {
    try {
      await removeListShare(invitation.id);
      setInvitations((current) => current.filter((entry) => entry.id !== invitation.id));
      setAppMessage(`Odrzucono zaproszenie do listy „${invitation.list_name}”.`);
    } catch (error) {
      setAppMessage(`Nie udało się odrzucić zaproszenia: ${getErrorMessage(error)}`, true);
    }
  }

  async function inviteCollaborator(list: ShoppingList, email: string): Promise<string | null> {
    try {
      await inviteToList(list.id, list.name, email);
      setAppMessage(`Dodano zaproszenie dla ${email}.`);
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function revokeCollaborator(share: ShoppingListShare): Promise<string | null> {
    try {
      await removeListShare(share.id);
      setAppMessage(`Cofnięto dostęp dla ${share.email}.`);
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function addContact(name: string, email: string): Promise<string | null> {
    try {
      const contact = await createSavedContact(name, email);
      setContacts((current) =>
        [...current, contact].sort((left, right) => left.position - right.position)
      );
      setAppMessage(`Zapisano kontakt „${contact.name}”.`);
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function editContact(
    contactId: string,
    name: string,
    email: string
  ): Promise<string | null> {
    try {
      const contact = await updateSavedContact(contactId, name, email);
      setContacts((current) =>
        current.map((entry) => entry.id === contactId ? contact : entry)
          .sort((left, right) => left.position - right.position)
      );
      setAppMessage(`Zaktualizowano kontakt „${contact.name}”.`);
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function removeContact(contact: SavedContact): Promise<string | null> {
    try {
      await deleteContact(contact.id);
      setContacts((current) => current.filter((entry) => entry.id !== contact.id));
      setAppMessage(`Usunięto kontakt „${contact.name}”.`);
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  async function changeContactOrder(orderedContacts: SavedContact[]): Promise<string | null> {
    const updatedContacts = orderedContacts.map((contact, position) => ({
      ...contact,
      position
    }));
    try {
      await saveContactOrder(updatedContacts);
      setContacts(updatedContacts);
      setAppMessage("Zapisano kolejność kontaktów.");
      return null;
    } catch (error) {
      return getErrorMessage(error);
    }
  }

  return (
    <main class={session() ? "shell" : "shell login-shell"}>
      <Show
        when={!loading()}
        fallback={<section class="panel auth-panel" aria-label="Ładowanie aplikacji" />}
      >
        <Show
          when={session()}
          fallback={<AuthPanel notice={authNotice()} busy={signingIn()} onSignIn={signIn} />}
        >
          <section aria-label="Twoje listy zakupów">
            <AppHeader
              email={session()?.user.email ?? ""}
              canCreateList={!selectedList()}
              onCreateList={() => setCreateListOpen(true)}
              onManageContacts={() => setContactsDialogOpen(true)}
              onLogout={signOut}
            />
            <ShoppingListsView
              lists={lists()}
              invitations={invitations()}
              userId={session()?.user.id ?? ""}
              onAcceptInvitation={(invitation) => void acceptInvitation(invitation)}
              onDeclineInvitation={(invitation) => void declineInvitation(invitation)}
              onOpen={setSelectedListId}
              onEdit={setEditingList}
              onShare={setSharingList}
              onDelete={setPendingDeleteListId}
            />
            <Show when={selectedList()}>
              {(list) => (
                <ShoppingListDetail
                  list={list()}
                  contacts={contacts()}
                  currentUserEmail={session()?.user.email ?? ""}
                  currentUserId={session()?.user.id ?? ""}
                  onClose={() => setSelectedListId(null)}
                  onEdit={() => setEditingList(list())}
                  onToggleItem={toggleItem}
                />
              )}
            </Show>
            <Notice message={appNotice().message} isError={appNotice().isError} />
            <Show when={editingList()}>
              {(list) => (
                <EditListDialog
                  list={list()}
                  onSave={saveListDetails}
                  onClose={() => setEditingList(null)}
                />
              )}
            </Show>
            <Show when={sharingList()}>
              {(list) => (
                <ShareListDialog
                  list={list()}
                  userEmail={session()?.user.email ?? ""}
                  contacts={contacts()}
                  onInvite={inviteCollaborator}
                  onRevoke={revokeCollaborator}
                  onManageContacts={() => setContactsDialogOpen(true)}
                  onClose={() => setSharingList(null)}
                />
              )}
            </Show>
            <Show when={contactsDialogOpen()}>
              <SavedContactsDialog
                contacts={contacts()}
                onCreate={addContact}
                onUpdate={editContact}
                onDelete={removeContact}
                onReorder={changeContactOrder}
                onClose={() => setContactsDialogOpen(false)}
              />
            </Show>
            <Show when={createListOpen()}>
              <CreateListDialog
                onSave={addList}
                onClose={() => setCreateListOpen(false)}
              />
            </Show>
            <Show when={pendingDeleteListId()}>
              {(id) => (
                <ConfirmDeleteListDialog
                  onDelete={() => {
                    const listId = id();
                    setPendingDeleteListId(null);
                    void removeList(listId);
                  }}
                  onCancel={() => setPendingDeleteListId(null)}
                />
              )}
            </Show>
          </section>
        </Show>
      </Show>
    </main>
  );
}
