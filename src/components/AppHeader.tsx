interface AppHeaderProps {
  email: string;
  onLogout: () => void;
}

export default function AppHeader(props: AppHeaderProps) {
  return (
    <header class="app-header">
      <div>
        <p class="brand">Twoje konto</p>
        <h2 id="welcome-title">Moje listy</h2>
      </div>
      <div class="account">
        <span>{props.email}</span>
        <button class="button button-secondary button-small" type="button" onClick={props.onLogout}>
          Wyloguj
        </button>
      </div>
    </header>
  );
}
