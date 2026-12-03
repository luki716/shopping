import { For } from "solid-js";
import type { ShoppingItem, ShoppingList } from "../types";

interface ShoppingListDetailProps {
  list: ShoppingList;
  onBack: () => void;
  onAddItem: (text: string) => void;
  onToggleItem: (id: string, checked: boolean) => void;
  onRemoveItem: (id: string) => void;
}

export default function ShoppingListDetail(props: ShoppingListDetailProps) {
  let itemInput!: HTMLInputElement;

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const text = itemInput.value.trim();
    if (!text) return;

    props.onAddItem(text);
    itemInput.value = "";
    itemInput.focus();
  }

  return (
    <section aria-labelledby="detail-title">
      <div class="detail-heading">
        <button class="back-button" type="button" onClick={props.onBack}>
          <span aria-hidden="true">←</span>
          <span>Wszystkie listy</span>
        </button>
        <h2 id="detail-title">{props.list.name}</h2>
      </div>
      <div class="list-card">
        {props.list.items.length === 0 && (
          <p class="panel-copy">Ta lista jest pusta. Dodaj pierwszy produkt poniżej.</p>
        )}
        <ul class="item-list">
          <For each={props.list.items}>
            {(item: ShoppingItem) => (
              <li class="item-row">
                <input
                  type="checkbox"
                  checked={item.checked}
                  aria-label={`Oznacz ${item.text} jako kupione`}
                  onChange={(event) => props.onToggleItem(item.id, event.currentTarget.checked)}
                />
                <span class={{ "item-text": true, "is-checked": item.checked }}>
                  {item.text}
                </span>
                <button
                  class="remove-item"
                  type="button"
                  aria-label={`Usuń produkt ${item.text}`}
                  onClick={() => props.onRemoveItem(item.id)}
                >
                  ×
                </button>
              </li>
            )}
          </For>
        </ul>
        <form class="add-item" onSubmit={submit}>
          <input
            ref={itemInput}
            type="text"
            maxlength="120"
            placeholder="Dodaj produkt"
            aria-label={`Dodaj produkt do listy ${props.list.name}`}
            required
          />
          <button class="button button-primary button-small" type="submit">
            Dodaj produkt
          </button>
        </form>
      </div>
    </section>
  );
}
