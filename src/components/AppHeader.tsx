import { Show } from "solid-js";

interface AppHeaderProps {
  email: string;
  canCreateList: boolean;
  onCreateList: () => void;
  onManageContacts: () => void;
  onLogout: () => void;
}

export default function AppHeader(props: AppHeaderProps) {
  let userMenu!: HTMLDetailsElement;

  return (
    <header class="app-header">
      <div class="heading-actions">
        <h2 id="welcome-title">Moje listy</h2>
        <Show when={props.canCreateList}>
          <button
            class="create-list-button"
            type="button"
            aria-label="Utwórz nową listę"
            title="Utwórz nową listę"
            onClick={props.onCreateList}
          >
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </Show>
      </div>
      <div class="account">
        <span>{props.email}</span>
        <details ref={userMenu} class="user-menu">
          <summary class="user-menu-trigger" aria-label="Menu użytkownika" title="Menu użytkownika">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          </summary>
          <div class="user-menu-dropdown">
            <button
              type="button"
              onClick={() => {
                userMenu.open = false;
                props.onManageContacts();
              }}
            >
              Zapisane osoby
            </button>
            <button type="button" onClick={props.onLogout}>Wyloguj</button>
          </div>
        </details>
      </div>
    </header>
  );
}
