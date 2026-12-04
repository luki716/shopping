import { For, Show, createSignal, onSettled } from "solid-js";
import type { ListColor, ShoppingItem, ShoppingList } from "../types";
import { getListColorHex } from "../utils/listColors";
import ListColorSlider from "./ListColorSlider";
import Notice from "./Notice";

interface EditListDialogProps {
  list: ShoppingList;
  onSave: (
    id: string,
    name: string,
    items: ShoppingItem[],
    color: ListColor
  ) => Promise<string | null>;
  onClose: () => void;
}

export default function EditListDialog(props: EditListDialogProps) {
  const [name, setName] = createSignal(props.list.name);
  const [itemText, setItemText] = createSignal("");
  const [items, setItems] = createSignal(props.list.items.map((item) => ({ ...item })));
  const [color, setColor] = createSignal<ListColor>(getListColorHex(props.list.color));
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;
  let itemInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
    nameInput.select();
  });

  function addItem() {
    const text = itemText().trim();
    if (!text) return;

    setItems((current) => [
      ...current,
      { id: crypto.randomUUID(), text, checked: false, quantity: 1 }
    ]);
    setItemText("");
    itemInput.focus();
  }

  function changeItemQuantity(itemId: string, quantity: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;

    setItems((current) =>
      current.map((item) => item.id === itemId ? { ...item, quantity } : item)
    );
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const listName = name().trim();
    if (!listName) {
      setNotice("Nazwa listy nie może być pusta.");
      nameInput.focus();
      return;
    }

    const nextItems = [...items()];
    const pendingItem = itemText().trim();
    if (pendingItem) {
      nextItems.push({
        id: crypto.randomUUID(),
        text: pendingItem,
        checked: false,
        quantity: 1
      });
    }

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onSave(
        props.list.id,
        listName,
        nextItems,
        color()
      );
      if (errorMessage) {
        setNotice(`Nie udało się zapisać zmian: ${errorMessage}`);
        return;
      }

      dialog.close();
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      class="edit-dialog list-editor-dialog"
      aria-labelledby="edit-list-title"
      onClose={props.onClose}
      onCancel={(event) => {
        if (saving()) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === dialog && !saving()) dialog.close();
      }}
    >
      <button
        class="dialog-close"
        type="button"
        aria-label="Zamknij edycję listy"
        title="Zamknij"
        disabled={saving()}
        onClick={() => dialog.close()}
      >
        ×
      </button>
      <form onSubmit={submit}>
        <h2 id="edit-list-title">Edytuj listę</h2>
        <div class="field">
          <label for="edit-list-name">Tytuł listy</label>
          <input
            ref={nameInput}
            id="edit-list-name"
            name="name"
            type="text"
            maxlength="80"
            required
            value={name()}
            disabled={saving()}
            onInput={(event) => setName(event.currentTarget.value)}
          />
        </div>
        <div class="field">
          <label for="edit-list-item">Produkty</label>
          <div class="add-item">
            <input
              ref={itemInput}
              id="edit-list-item"
              type="text"
              maxlength="120"
              placeholder="Dodaj produkt"
              value={itemText()}
              disabled={saving()}
              onInput={(event) => setItemText(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addItem();
                }
              }}
            />
            <button
              class="button button-secondary button-small"
              type="button"
              disabled={saving() || !itemText().trim()}
              onClick={addItem}
            >
              Dodaj
            </button>
          </div>
        </div>
        <Show when={items().length > 0}>
          <div class="draft-items-table">
            <div class="draft-item draft-item-header" aria-hidden="true">
              <span>Produkt</span>
              <span>Ilość</span>
              <span />
            </div>
            <ul class="draft-items" aria-label="Produkty na liście">
              <For each={items()}>
                {(item) => (
                  <li class="draft-item">
                    <span>{item.text}</span>
                    <input
                      class="item-quantity"
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      aria-label={`Ilość produktu ${item.text}`}
                      disabled={saving()}
                      onInput={(event) => {
                        const quantity = event.currentTarget.valueAsNumber;
                        if (Number.isSafeInteger(quantity) && quantity >= 1) {
                          changeItemQuantity(item.id, quantity);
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
                      disabled={saving()}
                      onClick={() => setItems((current) =>
                        current.filter((entry) => entry.id !== item.id)
                      )}
                    >
                      ×
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>
        <fieldset class="color-picker">
          <legend>Kolor tła</legend>
          <ListColorSlider
            id={`edit-list-color-${props.list.id}`}
            value={color()}
            disabled={saving()}
            onChange={setColor}
          />
        </fieldset>
        <Show when={notice()}>
          <Notice message={notice()} isError={true} />
        </Show>
        <div class="actions">
          <button class="button button-primary" type="submit" disabled={saving()}>
            Zapisz
          </button>
          <button
            class="button button-secondary"
            type="button"
            disabled={saving()}
            onClick={() => dialog.close()}
          >
            Anuluj
          </button>
        </div>
      </form>
    </dialog>
  );
}
