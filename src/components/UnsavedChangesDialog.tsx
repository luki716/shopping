import { onSettled } from "solid-js";

interface UnsavedChangesDialogProps {
  onSave: () => void;
  onDiscard: () => void;
  onCancel: () => void;
}

export default function UnsavedChangesDialog(props: UnsavedChangesDialogProps) {
  let dialog!: HTMLDialogElement;

  onSettled(() => dialog.showModal());

  return (
    <dialog
      ref={dialog}
      class="confirm-changes-dialog"
      aria-labelledby="confirm-changes-title"
      onCancel={(event) => {
        event.preventDefault();
        props.onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialog) props.onCancel();
      }}
    >
      <h2 id="confirm-changes-title">Czy chcesz zapisać zmiany?</h2>
      <div class="confirm-changes-actions">
        <button class="button button-primary" type="button" onClick={props.onSave}>
          Zapisz
        </button>
        <button class="button button-secondary" type="button" onClick={props.onDiscard}>
          Nie zapisuj
        </button>
        <button class="button button-secondary" type="button" onClick={props.onCancel}>
          Anuluj
        </button>
      </div>
    </dialog>
  );
}
