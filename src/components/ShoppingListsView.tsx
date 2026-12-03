import { For, Show } from "solid-js";
import type { ShoppingList, ShoppingListShare } from "../types";
import ShoppingListCard from "./ShoppingListCard";

interface ShoppingListsViewProps {
  lists: ShoppingList[];
  invitations: ShoppingListShare[];
  userId: string;
  onAcceptInvitation: (invitation: ShoppingListShare) => void;
  onDeclineInvitation: (invitation: ShoppingListShare) => void;
  onOpen: (id: string) => void;
  onRename: (list: ShoppingList) => void;
  onShare: (list: ShoppingList) => void;
  onDelete: (id: string) => void;
}

export default function ShoppingListsView(props: ShoppingListsViewProps) {
  return (
    <>
      <Show when={props.invitations.length > 0}>
        <section class="invitations" aria-labelledby="invitations-title">
          <h2 id="invitations-title">Zaproszenia do list</h2>
          <For each={props.invitations}>
            {(invitation) => (
              <article class="invitation-card">
                <div>
                  <strong>{invitation.list_name}</strong>
                  <p>Zaproszenie wysłane na {invitation.email}</p>
                </div>
                <div class="invitation-actions">
                  <button
                    class="button button-primary button-small"
                    type="button"
                    onClick={() => props.onAcceptInvitation(invitation)}
                  >
                    Akceptuj
                  </button>
                  <button
                    class="button button-secondary button-small"
                    type="button"
                    onClick={() => props.onDeclineInvitation(invitation)}
                  >
                    Odrzuć
                  </button>
                </div>
              </article>
            )}
          </For>
        </section>
      </Show>
      <div class="lists" aria-live="polite">
        <Show
          when={props.lists.length > 0}
          fallback={
            <p class="empty-state">
              {props.invitations.length > 0
                ? "Zaakceptuj zaproszenie, aby dodać współdzieloną listę."
                : "Nie masz jeszcze żadnych list. Kliknij +, aby utworzyć pierwszą."}
            </p>
          }
        >
          <For each={props.lists}>
            {(list) => (
              <ShoppingListCard
                list={list}
                isOwner={list.user_id === props.userId}
                onOpen={() => props.onOpen(list.id)}
                onRename={() => props.onRename(list)}
                onShare={() => props.onShare(list)}
                onDelete={() => props.onDelete(list.id)}
              />
            )}
          </For>
        </Show>
      </div>
    </>
  );
}
