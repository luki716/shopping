import { For, Show, createSignal } from "solid-js";
import type { ShoppingList } from "../types";
import ShoppingListCard from "./ShoppingListCard";

interface ShoppingListsViewProps {
  lists: ShoppingList[];
  creating: boolean;
  onCreate: (name: string) => Promise<boolean>;
  onOpen: (id: string) => void;
  onRename: (list: ShoppingList) => void;
  onDelete: (id: string) => void;
}

export default function ShoppingListsView(props: ShoppingListsViewProps) {
  const [name, setName] = createSignal("");

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const listName = name().trim();
    if (!listName) return;

    if (await props.onCreate(listName)) {
      setName("");
    }
  }

  return (
    <div>
      <form class="new-list" onSubmit={submit}>
        <input
          name="name"
          type="text"
          maxlength="80"
          placeholder="Nazwa nowej listy"
          aria-label="Nazwa nowej listy"
          required
          value={name()}
          onInput={(event) => setName(event.currentTarget.value)}
        />
        <button class="button button-primary" type="submit" disabled={props.creating}>
          Utwórz listę
        </button>
      </form>
      <div class="lists" aria-live="polite">
        <Show
          when={props.lists.length > 0}
          fallback={<p class="empty-state">Nie masz jeszcze żadnych list. Utwórz pierwszą powyżej.</p>}
        >
          <For each={props.lists}>
            {(list) => (
              <ShoppingListCard
                list={list}
                onOpen={() => props.onOpen(list.id)}
                onRename={() => props.onRename(list)}
                onDelete={() => props.onDelete(list.id)}
              />
            )}
          </For>
        </Show>
      </div>
    </div>
  );
}
