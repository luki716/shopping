import { onSettled } from "solid-js";

interface ConfirmDeleteListDialogProps {
  onDelete: () => void;
  onCancel: () => void;
}

export default function ConfirmDeleteListDialog(props: ConfirmDeleteListDialogProps) {
  let dialog!: HTMLDialogElement;

  onSettled(() => dialog.showModal());

  return (
    <dialog
      ref={dialog}
      class="confirm-changes-dialog"
      aria-labelledby="confirm-delete-list-title"
      onCancel={(event) => {
        event.preventDefault();
        props.onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialog) props.onCancel();
      }}
    >
      <h2 id="confirm-delete-list-title">Czy na pewno chcesz usunąć całą listę?</h2>
      <div class="confirm-changes-actions">
        <button class="button button-danger" type="button" onClick={props.onDelete}>
          Usuń
        </button>
        <button class="button button-secondary" type="button" onClick={props.onCancel}>
          Anuluj
        </button>
      </div>
    </dialog>
  );
}
