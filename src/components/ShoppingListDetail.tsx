import { For, onSettled } from "solid-js";
import type { ShoppingItem, ShoppingList } from "../types";
import { getListColorBackground } from "../utils/listColors";

interface ShoppingListDetailProps {
  list: ShoppingList;
  onClose: () => void;
  onEdit: () => void;
  onToggleItem: (id: string, checked: boolean) => void;
}

export default function ShoppingListDetail(props: ShoppingListDetailProps) {
  let dialog!: HTMLDialogElement;

  onSettled(() => dialog.showModal());

  return (
    <dialog
      ref={dialog}
      class="list-view-dialog"
      style={`background: ${getListColorBackground(props.list.color)}`}
      aria-labelledby="detail-title"
      onClose={props.onClose}
      onClick={(event) => {
        if (event.target === dialog) dialog.close();
      }}
    >
      <header class="list-view-heading">
        <h2 id="detail-title">{props.list.name}</h2>
        <button
          class="dialog-close"
          type="button"
          aria-label="Zamknij listę"
          onClick={() => dialog.close()}
        >
          ×
        </button>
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
                <label
                  class={{ "item-text": true, "is-checked": item.checked }}
                  for={`shopping-item-${item.id}`}
                >
                  {item.text}
                </label>
                <span class="item-quantity-display" aria-label={`Ilość: ${item.quantity}`}>
                  × {item.quantity}
                </span>
              </li>
            )}
          </For>
        </ul>
      )}
      <div class="actions">
        <button class="button button-primary" type="button" onClick={props.onEdit}>
          Edytuj listę
        </button>
        <button class="button button-secondary" type="button" onClick={() => dialog.close()}>
          Zamknij
        </button>
      </div>
    </dialog>
  );
}
