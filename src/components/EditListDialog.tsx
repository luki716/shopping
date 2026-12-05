import { For, Show, createSignal, onSettled } from "solid-js";
import type { ListColor, ShoppingItem, ShoppingList } from "../types";
import { getListColorBackground, getListColorHex } from "../utils/listColors";
import ListColorSlider from "./ListColorSlider";
import Notice from "./Notice";

interface EditListDialogProps {
  list: ShoppingList;
  onSave: (
    id: string,
    name: string,
    items: ShoppingItem[],
    startColor: ListColor,
    endColor: ListColor
  ) => Promise<string | null>;
  onClose: () => void;
}

export default function EditListDialog(props: EditListDialogProps) {
  const [name, setName] = createSignal(props.list.name);
  const [itemText, setItemText] = createSignal("");
  const [items, setItems] = createSignal(props.list.items.map((item) => ({ ...item })));
  const [startColor, setStartColor] = createSignal<ListColor>(
    getListColorHex(props.list.gradientStartColor)
  );
  const [endColor, setEndColor] = createSignal<ListColor>(
    getListColorHex(props.list.color)
  );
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

  function changeItemText(itemId: string, text: string) {
    setItems((current) =>
      current.map((item) => item.id === itemId ? { ...item, text } : item)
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

    const nextItems = items().map((item) => ({ ...item, text: item.text.trim() }));
    const emptyItem = nextItems.find((item) => !item.text);
    if (emptyItem) {
      setNotice("Nazwa produktu nie może być pusta.");
      dialog.querySelector<HTMLInputElement>(`#edit-list-item-${emptyItem.id}`)?.focus();
      return;
    }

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
        startColor(),
        endColor()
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
      class="edit-dialog list-view-dialog list-editor-dialog"
      style={`background: ${getListColorBackground(startColor(), endColor())}`}
      aria-label="Edytuj listę"
      onClose={props.onClose}
      onCancel={(event) => {
        if (saving()) event.preventDefault();
      }}
      onClick={(event) => {
        if (event.target === dialog && !saving()) dialog.close();
      }}
    >
      <form onSubmit={submit}>
        <header class="list-view-heading edit-list-heading">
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
          <div class="list-view-heading-actions">
            <button
              class="tile-action"
              type="submit"
              aria-label="Zapisz zmiany"
              title="Zapisz zmiany"
              disabled={saving()}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </button>
            <button
              class="tile-action dialog-close"
              type="button"
              aria-label="Zamknij edycję listy"
              title="Anuluj"
              disabled={saving()}
              onClick={() => dialog.close()}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>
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
              class="tile-action add-item-button"
              type="button"
              aria-label="Dodaj produkt"
              title="Dodaj produkt"
              disabled={saving() || !itemText().trim()}
              onClick={addItem}
            >
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        </div>
        <Show when={items().length > 0}>
          <ul class="item-list draft-items" aria-label="Produkty na liście">
            <For each={items()}>
              {(item) => (
                <li class="item-row draft-item">
                  <input
                    id={`edit-list-item-${item.id}`}
                    class="draft-item-text"
                    type="text"
                    maxlength="120"
                    required
                    value={item.text}
                    aria-label={`Nazwa produktu ${item.text}`}
                    disabled={saving()}
                    onInput={(event) =>
                      changeItemText(item.id, event.currentTarget.value)
                    }
                  />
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
        </Show>
        <fieldset class="color-picker">
          <legend>Kolor tła</legend>
          <ListColorSlider
            id={`edit-list-color-${props.list.id}`}
            startColor={startColor()}
            endColor={endColor()}
            disabled={saving()}
            onStartChange={setStartColor}
            onEndChange={setEndColor}
          />
        </fieldset>
        <Show when={notice()}>
          <Notice message={notice()} isError={true} />
        </Show>
      </form>
    </dialog>
  );
}
