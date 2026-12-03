interface NoticeProps {
  message: string;
  isError: boolean;
}

export default function Notice(props: NoticeProps) {
  return (
    <p class="notice" data-error={props.isError ? "true" : "false"} role="status" aria-live="polite">
      {props.message}
    </p>
  );
}
