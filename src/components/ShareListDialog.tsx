import { For, Show, createSignal, onSettled } from "solid-js";
import type { ShoppingList, ShoppingListShare } from "../types";
import { getListShares } from "../services/shoppingLists";
import { getErrorMessage } from "../utils/format";

interface ShareListDialogProps {
  list: ShoppingList;
  userEmail: string;
  onInvite: (list: ShoppingList, email: string) => Promise<string | null>;
  onRevoke: (share: ShoppingListShare) => Promise<string | null>;
  onClose: () => void;
}

export default function ShareListDialog(props: ShareListDialogProps) {
  const [shares, setShares] = createSignal<ShoppingListShare[]>([]);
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
    const email = emailInput.value.trim().toLowerCase();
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

      emailInput.value = "";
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
          <label for="share-email">Adres e-mail konta Google</label>
          <input
            ref={emailInput}
            id="share-email"
            name="email"
            type="email"
            autocomplete="email"
            placeholder="adres@example.com"
            required
            disabled={saving()}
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
