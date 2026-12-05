import { onSettled, Show } from "solid-js";

interface AppHeaderProps {
  email: string;
  canCreateList: boolean;
  onCreateList: () => void;
  onManageContacts: () => void;
  onLogout: () => void;
}

export default function AppHeader(props: AppHeaderProps) {
  let userMenu!: HTMLDetailsElement;

  onSettled(() => {
    function closeMenuOnOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Node && !userMenu.contains(event.target)) {
        userMenu.open = false;
      }
    }

    document.addEventListener("pointerdown", closeMenuOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeMenuOnOutsidePointer);
  });

  return (
    <header class="app-header">
      <div class="heading-actions">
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
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <circle cx="9" cy="10" r="2" />
                <path d="M5.5 17a3.5 3.5 0 0 1 7 0m3-7h3m-3 4h3" />
              </svg>
              <span>Zapisane osoby</span>
            </button>
            <button type="button" onClick={props.onLogout}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M10 17l5-5-5-5m5 5H3" />
                <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
              </svg>
              <span>Wyloguj</span>
            </button>
          </div>
        </details>
      </div>
    </header>
  );
}
