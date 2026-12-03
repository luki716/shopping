import { For, Show, createSignal, onSettled } from "solid-js";
import type { ListColor, ShoppingItem } from "../types";
import { DEFAULT_LIST_COLOR, LIST_COLOR_OPTIONS } from "../utils/listColors";
import Notice from "./Notice";

interface DraftItem {
  id: string;
  text: string;
}

interface CreateListDialogProps {
  onSave: (name: string, items: ShoppingItem[], color: ListColor) => Promise<string | null>;
  onClose: () => void;
}

export default function CreateListDialog(props: CreateListDialogProps) {
  const [name, setName] = createSignal("");
  const [itemText, setItemText] = createSignal("");
  const [items, setItems] = createSignal<DraftItem[]>([]);
  const [color, setColor] = createSignal<ListColor>(DEFAULT_LIST_COLOR);
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
  });

  function addItem() {
    const text = itemText().trim();
    if (!text) return;

    setItems((current) => [...current, { id: crypto.randomUUID(), text }]);
    setItemText("");
  }

  function hasChanges() {
    return name() !== "" ||
      itemText() !== "" ||
      items().length > 0 ||
      color() !== DEFAULT_LIST_COLOR;
  }

  async function save() {
    const listName = name().trim();
    if (!listName) {
      setNotice("Wpisz nazwę listy, aby ją zapisać.");
      nameInput.focus();
      return;
    }

    const allItems = [...items()];
    const pendingItem = itemText().trim();
    if (pendingItem) {
      allItems.push({ id: crypto.randomUUID(), text: pendingItem });
    }

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onSave(
        listName,
        allItems.map((item) => ({ ...item, checked: false })),
        color()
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

    if (!hasChanges() || !window.confirm("Czy zapisać zmiany?")) {
      dialog.close();
      return;
    }

    void save();
  }

  return (
    <dialog
      ref={dialog}
      class="create-list-dialog"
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
      <button
        class="dialog-close"
        type="button"
        aria-label="Zamknij"
        title="Zamknij"
        disabled={saving()}
        onClick={requestClose}
      >
        ×
      </button>
      <form onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}>
        <h2 id="create-list-title">Nowa lista</h2>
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
        <div class="field">
          <label for="new-list-item">Produkty</label>
          <div class="add-item">
            <input
              id="new-list-item"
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
          <ul class="draft-items" aria-label="Dodane produkty">
            <For each={items()}>
              {(item) => (
                <li class="draft-item">
                  <span>{item.text}</span>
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
          <legend>Kolor kafelka</legend>
          <div class="color-options">
            <For each={LIST_COLOR_OPTIONS}>
              {(option) => (
                <label class="color-option">
                  <input
                    type="radio"
                    name="list-color"
                    value={option.id}
                    checked={color() === option.id}
                    disabled={saving()}
                    onChange={() => setColor(option.id)}
                  />
                  <span class={`color-swatch swatch-${option.id}`} aria-hidden="true" />
                  <span>{option.label}</span>
                </label>
              )}
            </For>
          </div>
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
            onClick={requestClose}
          >
            Anuluj
          </button>
        </div>
      </form>
    </dialog>
  );
}
