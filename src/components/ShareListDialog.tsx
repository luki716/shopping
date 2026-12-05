import { For, Show, createSignal, onSettled } from "solid-js";
import type { SavedContact, ShoppingList, ShoppingListShare } from "../types";
import { getListShares } from "../services/shoppingLists";
import { getErrorMessage } from "../utils/format";

interface ShareListDialogProps {
  list: ShoppingList;
  userEmail: string;
  contacts: SavedContact[];
  onInvite: (list: ShoppingList, email: string) => Promise<string | null>;
  onRevoke: (share: ShoppingListShare) => Promise<string | null>;
  onManageContacts: () => void;
  onClose: () => void;
}

export default function ShareListDialog(props: ShareListDialogProps) {
  const [shares, setShares] = createSignal<ShoppingListShare[]>([]);
  const [recipientEmail, setRecipientEmail] = createSignal("");
  const [loading, setLoading] = createSignal(true);
  const [saving, setSaving] = createSignal(false);
  const [notice, setNotice] = createSignal("");
  let dialog!: HTMLDialogElement;
  let emailInput!: HTMLInputElement;

  async function refreshShares(): Promise<string | null> {
    setLoading(true);
    try {
      setShares(await getListShares(props.list.id));
      setNotice("");
      return null;
    } catch (error) {
      const message = getErrorMessage(error);
      setNotice(`Nie udało się wczytać dostępu: ${message}`);
      return message;
    } finally {
      setLoading(false);
    }
  }

  onSettled(() => {
    dialog.showModal();
    emailInput.focus();
    void refreshShares();
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const email = recipientEmail().trim().toLowerCase();
    if (email === props.userEmail.trim().toLowerCase()) {
      setNotice("Ta lista jest już dostępna dla Twojego konta.");
      return;
    }

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onInvite(props.list, email);
      if (errorMessage) {
        setNotice(`Nie udało się dodać zaproszenia: ${errorMessage}`);
        return;
      }

      setRecipientEmail("");
      const refreshError = await refreshShares();
      setNotice(
        refreshError
          ? `Zaproszenie dodano, ale nie udało się odświeżyć statusów: ${refreshError}`
          : "Zaproszenie utworzone. Pojawi się po zalogowaniu na wskazane konto Google."
      );
    } finally {
      setSaving(false);
    }
  }

  async function revoke(share: ShoppingListShare) {
    const message = share.accepted_by
      ? `Czy na pewno cofnąć dostęp do listy dla ${share.email}?`
      : `Czy na pewno anulować zaproszenie dla ${share.email}?`;
    if (!window.confirm(message)) return;

    setSaving(true);
    setNotice("");
    try {
      const errorMessage = await props.onRevoke(share);
      if (errorMessage) {
        setNotice(`Nie udało się cofnąć dostępu: ${errorMessage}`);
        return;
      }
      const refreshError = await refreshShares();
      setNotice(
        refreshError
          ? `Dostęp cofnięty, ale nie udało się odświeżyć statusów: ${refreshError}`
          : "Dostęp został cofnięty."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      class="edit-dialog share-dialog"
      onClose={props.onClose}
      aria-labelledby="share-dialog-title"
    >
      <button
        class="dialog-close"
        type="button"
        aria-label="Zamknij"
        onClick={() => dialog.close()}
      >
        ×
      </button>
      <h2 id="share-dialog-title">Udostępnij listę</h2>
      <p class="panel-copy">„{props.list.name}”</p>
      <form onSubmit={submit}>
        <div class="field">
          <label for="share-contact">Osoba do zaproszenia</label>
          <div class="contact-select-row">
            <select
              id="share-contact"
              value={recipientEmail()}
              disabled={saving()}
              onChange={(event) => setRecipientEmail(event.currentTarget.value)}
            >
              <option value="">Wybierz osobę albo wpisz nowy adres</option>
              <For each={props.contacts}>
                {(contact) => (
                  <option value={contact.email}>
                    {contact.name} — {contact.email}
                  </option>
                )}
              </For>
            </select>
            <button
              class="tile-action contact-manager-trigger"
              type="button"
              aria-label="Zarządzaj zapisanymi osobami"
              title="Zarządzaj zapisanymi osobami"
              onClick={props.onManageContacts}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M5.5 17a3.5 3.5 0 0 1 7 0m3-7h3m-3 4h3" />
              </svg>
            </button>
          </div>
        </div>
        <div class="field">
          <label for="share-email">Adres e-mail konta Google</label>
          <input
            ref={emailInput}
            id="share-email"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="adres@example.com"
            required
            value={recipientEmail()}
            disabled={saving()}
            onInput={(event) => setRecipientEmail(event.currentTarget.value)}
          />
        </div>
        <button class="button button-primary" type="submit" disabled={saving()}>
          Zaproś
        </button>
      </form>

      <section class="share-members" aria-labelledby="share-members-title">
        <h3 id="share-members-title">Dostęp do listy</h3>
        <Show when={!loading()} fallback={<p class="panel-copy">Wczytywanie…</p>}>
          <Show
            when={shares().length > 0}
            fallback={<p class="panel-copy">Lista nie jest jeszcze udostępniona.</p>}
          >
            <ul>
              <For each={shares()}>
                {(share) => (
                  <li>
                    <div class="share-member-info">
                      <strong>{share.email}</strong>
                      <span>{share.accepted_by ? "Ma dostęp" : "Oczekuje na akceptację"}</span>
                    </div>
                    <button
                      class="button button-secondary button-small"
                      type="button"
                      disabled={saving()}
                      onClick={() => void revoke(share)}
                    >
                      {share.accepted_by ? "Cofnij dostęp" : "Anuluj"}
                    </button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </Show>
      </section>
      <p class="notice" role="status" aria-live="polite">
        {notice()}
      </p>
    </dialog>
  );
}
