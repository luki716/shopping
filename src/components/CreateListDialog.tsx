import { Show, createSignal, onSettled } from "solid-js";
import type { ListColor, ShoppingItem } from "../types";
import {
  DEFAULT_LIST_COLOR,
  getDefaultGradientStart,
  getListColorBackground
} from "../utils/listColors";
import ListColorSlider from "./ListColorSlider";
import ListItemsEditor from "./ListItemsEditor";
import Notice from "./Notice";
import UnsavedChangesDialog from "./UnsavedChangesDialog";

interface DraftItem {
  id: string;
  text: string;
  quantity: number;
}

interface CreateListDialogProps {
  onSave: (
    name: string,
    items: ShoppingItem[],
    startColor: ListColor,
    endColor: ListColor
  ) => Promise<string | null>;
  onClose: () => void;
}

export default function CreateListDialog(props: CreateListDialogProps) {
  const [name, setName] = createSignal("");
  const [itemText, setItemText] = createSignal("");
  const [items, setItems] = createSignal<DraftItem[]>([]);
  const [startColor, setStartColor] = createSignal<ListColor>(
    getDefaultGradientStart(DEFAULT_LIST_COLOR)
  );
  const [endColor, setEndColor] = createSignal<ListColor>(DEFAULT_LIST_COLOR);
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  const [confirmChangesOpen, setConfirmChangesOpen] = createSignal(false);
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
  });

  function addItem(text: string) {
    setItems((current) => [
      ...current,
      { id: crypto.randomUUID(), text, quantity: 1 }
    ]);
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

  function hasChanges() {
    return name() !== "" ||
      itemText() !== "" ||
      items().length > 0 ||
      startColor() !== getDefaultGradientStart(DEFAULT_LIST_COLOR) ||
      endColor() !== DEFAULT_LIST_COLOR;
  }

  async function save() {
    const listName = name().trim();
    if (!listName) {
      setNotice("Wpisz nazwę listy, aby ją zapisać.");
      nameInput.focus();
      return;
    }

    const allItems = items().map((item) => ({ ...item, text: item.text.trim() }));
    const emptyItem = allItems.find((item) => !item.text);
    if (emptyItem) {
      setNotice("Nazwa produktu nie może być pusta.");
      dialog.querySelector<HTMLInputElement>(
        `#product-new-list-${emptyItem.id}`
      )?.focus();
      return;
    }

    const pendingItem = itemText().trim();
    if (pendingItem) {
      allItems.push({ id: crypto.randomUUID(), text: pendingItem, quantity: 1 });
    }

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onSave(
        listName,
        allItems.map((item) => ({ ...item, checked: false })),
        startColor(),
        endColor()
      );
      if (errorMessage) {
        setNotice(`Nie udało się utworzyć listy: ${errorMessage}`);
        return;
      }

      dialog.close();
    } finally {
      setSaving(false);
    }
  }

  function requestClose() {
    if (saving()) return;

    if (!hasChanges()) {
      dialog.close();
      return;
    }

    setConfirmChangesOpen(true);
  }

  function saveAndClose() {
    setConfirmChangesOpen(false);
    void save();
  }

  function discardAndClose() {
    setConfirmChangesOpen(false);
    dialog.close();
  }

  return (
    <dialog
      ref={dialog}
      class="create-list-dialog"
      style={`background: ${getListColorBackground(startColor(), endColor())}`}
      aria-labelledby="create-list-title"
      onClose={props.onClose}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === dialog) requestClose();
      }}
    >
      <form onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}>
        <header class="list-view-heading create-list-heading">
          <h2 id="create-list-title">Nowa lista</h2>
          <div class="list-view-heading-actions">
            <button
              class="tile-action"
              type="submit"
              aria-label="Zapisz listę"
              title="Zapisz listę"
              disabled={saving()}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m5 12 4 4L19 6" />
              </svg>
            </button>
            <button
              class="tile-action dialog-close"
              type="button"
              aria-label="Zamknij tworzenie listy"
              title="Zamknij"
              disabled={saving()}
              onClick={requestClose}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>
        <div class="field">
          <label for="new-list-name">Nazwa listy</label>
          <input
            ref={nameInput}
            id="new-list-name"
            name="name"
            type="text"
            maxlength="80"
            placeholder="Np. Zakupy na weekend"
            required
            value={name()}
            onInput={(event) => setName(event.currentTarget.value)}
          />
        </div>
        <ListItemsEditor
          idPrefix="new-list"
          items={items()}
          itemText={itemText()}
          disabled={saving()}
          onItemTextChange={setItemText}
          onAddItem={addItem}
          onTextChange={changeItemText}
          onQuantityChange={changeItemQuantity}
          onRemoveItem={(itemId) => setItems((current) =>
            current.filter((item) => item.id !== itemId)
          )}
        />
        <Show when={notice()}>
          <Notice message={notice()} isError={true} />
        </Show>
        <fieldset class="color-picker">
          <legend>Kolor tła</legend>
          <ListColorSlider
            id="new-list-color"
            startColor={startColor()}
            endColor={endColor()}
            disabled={saving()}
            onStartChange={setStartColor}
            onEndChange={setEndColor}
          />
        </fieldset>
      </form>
      <Show when={confirmChangesOpen()}>
        <UnsavedChangesDialog
          onSave={saveAndClose}
          onDiscard={discardAndClose}
          onCancel={() => setConfirmChangesOpen(false)}
        />
      </Show>
    </dialog>
  );
}
