import { Show, createSignal, onSettled } from "solid-js";
import type { ListColor, ShoppingItem, ShoppingList } from "../types";
import { getListColorBackground, getListColorHex } from "../utils/listColors";
import ListColorSlider from "./ListColorSlider";
import ListItemsEditor from "./ListItemsEditor";
import Notice from "./Notice";
import UnsavedChangesDialog from "./UnsavedChangesDialog";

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
  const [confirmChangesOpen, setConfirmChangesOpen] = createSignal(false);
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
    nameInput.select();
  });

  function addItem(text: string) {
    setItems((current) => [
      ...current,
      { id: crypto.randomUUID(), text, checked: false, quantity: 1 }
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
    const originalItems = props.list.items;
    const currentItems = items();
    return name() !== props.list.name ||
      itemText().trim() !== "" ||
      startColor() !== getListColorHex(props.list.gradientStartColor) ||
      endColor() !== getListColorHex(props.list.color) ||
      currentItems.length !== originalItems.length ||
      currentItems.some((item, index) => {
        const original = originalItems[index];
        return !original ||
          item.id !== original.id ||
          item.text !== original.text ||
          item.checked !== original.checked ||
          item.quantity !== original.quantity ||
          item.addedBy !== original.addedBy;
      });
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
    void saveChanges();
  }

  function discardAndClose() {
    setConfirmChangesOpen(false);
    dialog.close();
  }

  async function saveChanges() {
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
      dialog.querySelector<HTMLInputElement>(
        `#product-edit-${props.list.id}-${emptyItem.id}`
      )?.focus();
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

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    await saveChanges();
  }

  return (
    <dialog
      ref={dialog}
      class="edit-dialog list-view-dialog list-editor-dialog"
      style={`background: ${getListColorBackground(startColor(), endColor())}`}
      aria-label="Edytuj listę"
      onClose={props.onClose}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === dialog) requestClose();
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
              onClick={requestClose}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m18 6-12 12M6 6l12 12" />
              </svg>
            </button>
          </div>
        </header>
        <ListItemsEditor
          idPrefix={`edit-${props.list.id}`}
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
            id={`edit-list-color-${props.list.id}`}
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
