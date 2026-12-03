import Notice from "./Notice";
import type { NoticeState } from "../types";

interface AuthPanelProps {
  notice: NoticeState;
  busy: boolean;
  onSignIn: () => void;
}

export default function AuthPanel(props: AuthPanelProps) {
  return (
    <section class="panel" aria-labelledby="auth-title">
      <h2 id="auth-title">Zaloguj się do swoich list</h2>
      <p class="panel-copy">Wybierz konto Google, aby bezpiecznie otworzyć swoje listy zakupów.</p>
      <button
        class="google-signin"
        type="button"
        disabled={props.busy}
        onClick={props.onSignIn}
      >
        <span class="google-mark" aria-hidden="true">G</span>
        <span>Kontynuuj z Google</span>
      </button>
      <Notice message={props.notice.message} isError={props.notice.isError} />
    </section>
  );
}
