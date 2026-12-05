import { For, onSettled } from "solid-js";
import type { SavedContact, ShoppingItem, ShoppingList } from "../types";
import { getListColorBackground } from "../utils/listColors";

interface ShoppingListDetailProps {
  list: ShoppingList;
  contacts: SavedContact[];
  onClose: () => void;
  onEdit: () => void;
  onToggleItem: (id: string, checked: boolean) => void;
}

export default function ShoppingListDetail(props: ShoppingListDetailProps) {
  let dialog!: HTMLDialogElement;

  function getAuthorLabel(email?: string): string {
    if (!email) return "nieznanego użytkownika";
    return props.contacts.find(
      (contact) => contact.email.toLowerCase() === email.toLowerCase()
    )?.name ?? email;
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
        <ul class="item-list">
          <For each={props.list.items}>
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
                  <small class="item-added-by">
                    {getAuthorLabel(item.addedBy)}
                  </small>
                </div>
                <span class="item-quantity-display" aria-label={`Ilość: ${item.quantity}`}>
                  × {item.quantity}
                </span>
              </li>
            )}
          </For>
        </ul>
      )}
    </dialog>
  );
}
