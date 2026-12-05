import { For, Show } from "solid-js";

interface EditableListItem {
  id: string;
  text: string;
  quantity: number;
}

interface ListItemsEditorProps {
  idPrefix: string;
  items: EditableListItem[];
  itemText: string;
  disabled: boolean;
  onItemTextChange: (text: string) => void;
  onAddItem: (text: string) => void;
  onTextChange: (itemId: string, text: string) => void;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onRemoveItem: (itemId: string) => void;
}

export default function ListItemsEditor(props: ListItemsEditorProps) {
  let itemInput!: HTMLInputElement;

  function addItem() {
    const text = props.itemText.trim();
    if (!text) return;

    props.onAddItem(text);
    props.onItemTextChange("");
    itemInput.focus();
  }

  return (
    <div class="list-items-editor">
      <div class="field">
        <label for={`new-item-${props.idPrefix}`}>Produkty</label>
        <div class="add-item">
          <input
            ref={itemInput}
            id={`new-item-${props.idPrefix}`}
            type="text"
            maxlength="120"
            placeholder="Dodaj produkt"
            value={props.itemText}
            disabled={props.disabled}
            onInput={(event) => props.onItemTextChange(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addItem();
              }
            }}
          />
          <button
            class="tile-action add-item-button"
            type="button"
            aria-label="Dodaj produkt"
            title="Dodaj produkt"
            disabled={props.disabled || !props.itemText.trim()}
            onClick={addItem}
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      </div>
      <Show when={props.items.length > 0}>
        <ul class="item-list draft-items" aria-label="Produkty na liście">
          <For each={props.items}>
            {(item) => (
              <li class="item-row draft-item">
                <input
                  id={`product-${props.idPrefix}-${item.id}`}
                  class="draft-item-text"
                  type="text"
                  maxlength="120"
                  required
                  value={item.text}
                  aria-label={`Nazwa produktu ${item.text}`}
                  disabled={props.disabled}
                  onInput={(event) =>
                    props.onTextChange(item.id, event.currentTarget.value)
                  }
                />
                <input
                  class="item-quantity"
                  type="number"
                  min="1"
                  step="1"
                  value={item.quantity}
                  aria-label={`Ilość produktu ${item.text}`}
                  disabled={props.disabled}
                  onInput={(event) => {
                    const quantity = event.currentTarget.valueAsNumber;
                    if (Number.isSafeInteger(quantity) && quantity >= 1) {
                      props.onQuantityChange(item.id, quantity);
                    }
                  }}
                  onBlur={(event) => {
                    const quantity = event.currentTarget.valueAsNumber;
                    if (!Number.isSafeInteger(quantity) || quantity < 1) {
                      event.currentTarget.value = String(item.quantity);
                    }
                  }}
                />
                <button
                  class="remove-item"
                  type="button"
                  aria-label={`Usuń produkt ${item.text}`}
                  disabled={props.disabled}
                  onClick={() => props.onRemoveItem(item.id)}
                >
                  ×
                </button>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
