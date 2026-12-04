import { Show, createMemo } from "solid-js";
import type { ShoppingList } from "../types";
import { formatProductCount } from "../utils/format";
import { getListColorBackground } from "../utils/listColors";

interface ShoppingListCardProps {
  list: ShoppingList;
  isOwner: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onShare: () => void;
  onDelete: () => void;
}

export default function ShoppingListCard(props: ShoppingListCardProps) {
  const completedCount = createMemo(() =>
    props.list.items.filter((item) => item.checked).length
  );
  const itemCount = createMemo(() => props.list.items.length);
  const progress = createMemo(() =>
    itemCount() ? `${completedCount() / itemCount() * 100}%` : "0%"
  );

  return (
    <article
      class="list-tile"
      style={`background: ${getListColorBackground(props.list.gradientStartColor, props.list.color)}`}
    >
      <button
        class="tile-open"
        type="button"
        aria-label={`Otwórz listę ${props.list.name}`}
        onClick={props.onOpen}
      >
        <span class="tile-symbol" aria-hidden="true">✓</span>
        <span class="tile-title">{props.list.name}</span>
        <span class="tile-count">
          {itemCount()
            ? formatProductCount(itemCount())
            : "Brak produktów"}
        </span>
        <span class="tile-progress" aria-hidden="true">
          <span style={{ width: progress() }} />
        </span>
      </button>
      <div class="tile-actions">
        <Show when={props.isOwner}>
          <button
            class="tile-action"
            type="button"
            aria-label={`Udostępnij listę ${props.list.name}`}
            title={`Udostępnij listę ${props.list.name}`}
            onClick={props.onShare}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4" />
            </svg>
          </button>
        </Show>
        <button
          class="tile-action"
          type="button"
          aria-label={`Edytuj listę ${props.list.name}`}
          title={`Edytuj listę ${props.list.name}`}
          onClick={props.onEdit}
        >
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
          </svg>
        </button>
        <Show when={props.isOwner}>
          <button
            class="tile-action delete"
            type="button"
            aria-label={`Usuń listę ${props.list.name}`}
            title={`Usuń listę ${props.list.name}`}
            onClick={props.onDelete}
          >
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m5 4v6m4-6v6" />
            </svg>
          </button>
        </Show>
      </div>
    </article>
  );
}
