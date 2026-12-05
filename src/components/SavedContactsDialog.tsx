import { For, Show, createSignal, onSettled } from "solid-js";
import type { SavedContact } from "../types";

interface SavedContactsDialogProps {
  contacts: SavedContact[];
  onCreate: (name: string, email: string) => Promise<string | null>;
  onUpdate: (id: string, name: string, email: string) => Promise<string | null>;
  onDelete: (contact: SavedContact) => Promise<string | null>;
  onReorder: (contacts: SavedContact[]) => Promise<string | null>;
  onClose: () => void;
}

export default function SavedContactsDialog(props: SavedContactsDialogProps) {
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [editingContactId, setEditingContactId] = createSignal<string | null>(null);
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  let dialog!: HTMLDialogElement;
  let nameInput!: HTMLInputElement;

  onSettled(() => {
    dialog.showModal();
    nameInput.focus();
  });

  function resetForm() {
    setName("");
    setEmail("");
    setEditingContactId(null);
  }

  function editContact(contact: SavedContact) {
    setEditingContactId(contact.id);
    setName(contact.name);
    setEmail(contact.email);
    nameInput.focus();
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      const currentId = editingContactId();
      const errorMessage = currentId
        ? await props.onUpdate(currentId, name(), email())
        : await props.onCreate(name(), email());
      if (errorMessage) {
        setNotice(`Nie udało się zapisać kontaktu: ${errorMessage}`);
        return;
      }

      setNotice(currentId ? "Kontakt został zaktualizowany." : "Kontakt został dodany.");
      resetForm();
    } finally {
      setSaving(false);
    }
  }

  async function deleteContact(contact: SavedContact) {
    if (!window.confirm(`Czy na pewno usunąć kontakt „${contact.name}”?`)) return;

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onDelete(contact);
      if (errorMessage) {
        setNotice(`Nie udało się usunąć kontaktu: ${errorMessage}`);
        return;
      }
      if (editingContactId() === contact.id) resetForm();
      setNotice(`Usunięto kontakt „${contact.name}”.`);
    } finally {
      setSaving(false);
    }
  }

  async function moveContact(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= props.contacts.length) return;

    const nextContacts = [...props.contacts];
    [nextContacts[index], nextContacts[nextIndex]] = [
      nextContacts[nextIndex],
      nextContacts[index]
    ];

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onReorder(nextContacts);
      setNotice(errorMessage
        ? `Nie udało się zmienić kolejności: ${errorMessage}`
        : "Zmieniono kolejność kontaktów.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      class="edit-dialog contact-manager-dialog"
      aria-labelledby="contact-manager-title"
      onClose={props.onClose}
    >
      <button
        class="dialog-close"
        type="button"
        aria-label="Zamknij"
        title="Zamknij"
        onClick={() => dialog.close()}
      >
        ×
      </button>
      <h2 id="contact-manager-title">Zapisane osoby</h2>
      <form class="contact-manager-form" onSubmit={submit}>
        <div class="field">
          <label for="contact-manager-name">Nazwa</label>
          <input
            ref={nameInput}
            id="contact-manager-name"
            type="text"
            maxlength="80"
            placeholder="Np. Żona"
            required
            value={name()}
            disabled={saving()}
            onInput={(event) => setName(event.currentTarget.value)}
          />
        </div>
        <div class="field">
          <label for="contact-manager-email">Adres e-mail</label>
          <input
            id="contact-manager-email"
            type="email"
            autocomplete="email"
            placeholder="adres@example.com"
            required
            value={email()}
            disabled={saving()}
            onInput={(event) => setEmail(event.currentTarget.value)}
          />
        </div>
        <div class="contact-manager-form-actions">
          <button class="button button-primary" type="submit" disabled={saving()}>
            {editingContactId() ? "Zapisz zmiany" : "Dodaj osobę"}
          </button>
          <Show when={editingContactId()}>
            <button
              class="button button-secondary"
              type="button"
              disabled={saving()}
              onClick={resetForm}
            >
              Anuluj edycję
            </button>
          </Show>
        </div>
      </form>

      <section class="contact-manager-list" aria-label="Twoje zapisane osoby">
        <Show
          when={props.contacts.length > 0}
          fallback={<p class="panel-copy">Nie masz jeszcze zapisanych osób.</p>}
        >
          <ul>
            <For each={props.contacts}>
              {(contact, index) => (
                <li>
                  <div class="contact-manager-info">
                    <strong>{contact.name}</strong>
                    <span>{contact.email}</span>
                  </div>
                  <div class="contact-manager-actions">
                    <button
                      class="tile-action"
                      type="button"
                      aria-label={`Przenieś ${contact.name} w górę`}
                      title="Przenieś w górę"
                      disabled={saving() || index() === 0}
                      onClick={() => void moveContact(index(), -1)}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="m6 14 6-6 6 6" />
                      </svg>
                    </button>
                    <button
                      class="tile-action"
                      type="button"
                      aria-label={`Przenieś ${contact.name} w dół`}
                      title="Przenieś w dół"
                      disabled={saving() || index() === props.contacts.length - 1}
                      onClick={() => void moveContact(index(), 1)}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="m6 10 6 6 6-6" />
                      </svg>
                    </button>
                    <button
                      class="tile-action"
                      type="button"
                      aria-label={`Edytuj ${contact.name}`}
                      title="Edytuj"
                      disabled={saving()}
                      onClick={() => editContact(contact)}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                      </svg>
                    </button>
                    <button
                      class="tile-action delete"
                      type="button"
                      aria-label={`Usuń ${contact.name}`}
                      title="Usuń"
                      disabled={saving()}
                      onClick={() => void deleteContact(contact)}
                    >
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6" />
                      </svg>
                    </button>
                  </div>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </section>
      <p class="notice" role="status" aria-live="polite">
        {notice()}
      </p>
    </dialog>
  );
}
