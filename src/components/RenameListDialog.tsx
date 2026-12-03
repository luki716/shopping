import { createSignal, onSettled } from "solid-js";
import type { ShoppingList } from "../types";

interface RenameListDialogProps {
  list: ShoppingList;
  onSave: (id: string, name: string) => Promise<string | null>;
  onClose: () => void;
}

export default function RenameListDialog(props: RenameListDialogProps) {
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
    nameInput.select();
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
      setNotice("Nazwa listy nie może być pusta.");
      return;
    }

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onSave(props.list.id, name);
      if (errorMessage) {
        setNotice(`Nie udało się zmienić nazwy: ${errorMessage}`);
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
      class="edit-dialog"
      onClose={props.onClose}
    >
      <form onSubmit={submit}>
        <h2>Zmień nazwę listy</h2>
        <div class="field">
          <label for="edit-list-name">Nowa nazwa</label>
          <input
            ref={nameInput}
            id="edit-list-name"
            name="name"
            type="text"
            maxlength="80"
            value={props.list.name}
            required
          />
        </div>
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
        <p class="notice" data-error="true" role="status" aria-live="polite">
          {notice()}
        </p>
      </form>
    </dialog>
  );
}
