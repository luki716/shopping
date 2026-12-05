import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import type { SavedContact, ShoppingItem, ShoppingList } from "../types";
import { getListColorBackground } from "../utils/listColors";

interface ShoppingListDetailProps {
  list: ShoppingList;
  contacts: SavedContact[];
  currentUserEmail: string;
  currentUserId: string;
  onClose: () => void;
  onEdit: () => void;
  onToggleItem: (id: string, checked: boolean) => void;
}

type ItemSortMode = "off" | "descending" | "ascending";

export default function ShoppingListDetail(props: ShoppingListDetailProps) {
  const [sortMode, setSortMode] = createSignal<ItemSortMode>("off");
  let dialog!: HTMLDialogElement;

  const visibleItems = createMemo(() => {
    const items = props.list.items;
    const mode = sortMode();
    if (mode === "off") return items;

    return [...items].sort((left, right) => {
      const checkedOrder = Number(left.checked) - Number(right.checked);
      return mode === "ascending" ? checkedOrder : -checkedOrder;
    });
  });

  function cycleSortMode() {
    setSortMode((mode) =>
      mode === "off" ? "descending" : mode === "descending" ? "ascending" : "off"
    );
  }

  function sortModeLabel(): string {
    if (sortMode() === "descending") {
      return "Sortowanie malejące: odhaczone najpierw. Kliknij, aby sortować rosnąco.";
    }
    if (sortMode() === "ascending") {
      return "Sortowanie rosnące: nieodhaczone najpierw. Kliknij, aby wyłączyć sortowanie.";
    }
    return "Sortowanie wyłączone. Kliknij, aby sortować malejąco.";
  }

  function getAuthorLabel(email?: string): string {
    if (!email) return "nieznanego użytkownika";
    return props.contacts.find(
      (contact) => contact.email.toLowerCase() === email.toLowerCase()
    )?.name ?? email;
  }

  function isCurrentUser(author?: string): boolean {
    if (!author) return false;
    const normalizedAuthor = author.trim().toLowerCase();
    const currentEmail = props.currentUserEmail.trim().toLowerCase();
    const currentId = props.currentUserId.toLowerCase();
    return (currentEmail !== "" && normalizedAuthor === currentEmail) ||
      (currentId !== "" && normalizedAuthor === currentId);
  }

  onSettled(() => dialog.showModal());

  return (
    <dialog
      ref={dialog}
      class="list-view-dialog"
      style={`background: ${getListColorBackground(props.list.gradientStartColor, props.list.color)}`}
      aria-labelledby="detail-title"
      onClose={props.onClose}
      onClick={(event) => {
        if (event.target === dialog) dialog.close();
      }}
    >
      <header class="list-view-heading">
        <h2 id="detail-title">{props.list.name}</h2>
        <div class="list-view-heading-actions">
          <button
            class="tile-action"
            type="button"
            aria-label={`Edytuj listę ${props.list.name}`}
            title="Edytuj listę"
            onClick={props.onEdit}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
            </svg>
          </button>
          <button
            class="tile-action dialog-close"
            type="button"
            aria-label="Zamknij listę"
            title="Zamknij"
            onClick={() => dialog.close()}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>
        </div>
      </header>
      {props.list.items.length === 0 ? (
        <p class="panel-copy">Ta lista jest pusta.</p>
      ) : (
        <>
          <div class="items-sort-toolbar">
            <button
              class="tile-action items-sort-toggle"
              type="button"
              aria-label={sortModeLabel()}
              title={sortModeLabel()}
              onClick={cycleSortMode}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <Show
                  when={sortMode() === "off"}
                  fallback={
                    <Show
                      when={sortMode() === "descending"}
                      fallback={
                        <>
                          <rect x="3" y="3" width="6" height="6" rx="1" />
                          <path d="M12 6h5m-5 7h5M20 18V6m0 0-2 2m2-2 2 2" />
                          <rect x="3" y="11" width="6" height="6" rx="1" />
                          <path d="m4.5 14 1.5 1.5 2.5-2.5" />
                        </>
                      }
                    >
                      <rect x="3" y="3" width="6" height="6" rx="1" />
                      <path d="m4.5 6 1.5 1.5L8.5 5" />
                      <path d="M12 6h5m-5 7h5M20 6v12m0 0-2-2m2 2 2-2" />
                      <rect x="3" y="11" width="6" height="6" rx="1" />
                    </Show>
                  }
                >
                  <path d="M4 6h8m-8 6h8m-8 6h8M17 9V4m0 0-2 2m2-2 2 2m-2 9v5m0 0-2-2m2 2 2-2" />
                </Show>
              </svg>
            </button>
          </div>
          <ul class="item-list">
            <For each={visibleItems()}>
              {(item: ShoppingItem) => (
                <li class="item-row">
                  <input
                    id={`shopping-item-${item.id}`}
                    type="checkbox"
                    checked={item.checked}
                    onChange={(event) => props.onToggleItem(item.id, event.currentTarget.checked)}
                  />
                  <div class="item-description">
                    <label
                      class={{ "item-text": true, "is-checked": item.checked }}
                      for={`shopping-item-${item.id}`}
                    >
                      {item.text}
                    </label>
                    <Show when={!isCurrentUser(item.addedBy)}>
                      <small class="item-added-by">
                        {getAuthorLabel(item.addedBy)}
                      </small>
                    </Show>
                  </div>
                  <span class="item-quantity-display" aria-label={`Ilość: ${item.quantity}`}>
                    × {item.quantity}
                  </span>
                </li>
              )}
            </For>
          </ul>
        </>
      )}
    </dialog>
  );
}
