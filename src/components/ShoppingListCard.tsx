import { createMemo } from "solid-js";
import type { ShoppingList } from "../types";
import { formatProductCount } from "../utils/format";

interface ShoppingListCardProps {
  list: ShoppingList;
  onOpen: () => void;
  onRename: () => void;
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
    <article class="list-tile">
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
            ? `${formatProductCount(itemCount())} · ${completedCount()} odhaczono`
            : "Brak produktów"}
        </span>
        <span class="tile-progress" aria-hidden="true">
          <span style={{ width: progress() }} />
        </span>
      </button>
      <div class="tile-actions">
        <button
          class="tile-action"
          type="button"
          aria-label={`Zmień nazwę listy ${props.list.name}`}
          title={`Zmień nazwę listy ${props.list.name}`}
          onClick={props.onRename}
        >
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
          </svg>
        </button>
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
      </div>
    </article>
  );
}
