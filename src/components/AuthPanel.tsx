import { Show } from "solid-js";
import Notice from "./Notice";
import type { NoticeState } from "../types";

interface AuthPanelProps {
  notice: NoticeState;
  busy: boolean;
  onSignIn: () => void;
}

export default function AuthPanel(props: AuthPanelProps) {
  return (
    <section class="panel auth-panel" aria-label="Logowanie">
      <button
        class="google-signin"
        type="button"
        disabled={props.busy}
        onClick={props.onSignIn}
      >
        <span class="google-mark" aria-hidden="true">G</span>
        <span>Kontynuuj z Google</span>
      </button>
      <Show when={props.notice.message}>
        <Notice message={props.notice.message} isError={props.notice.isError} />
      </Show>
    </section>
  );
}
