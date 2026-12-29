import type { InteractiveDeck } from "../schemas/deckSchema";

let pendingTemplates: Promise<InteractiveDeck[]> | null = null;

/** Lazily loads and caches all 93 Zod-validated curriculum templates in a separate chunk. */
export function loadAll93Templates(): Promise<InteractiveDeck[]> {
  if (pendingTemplates === null) {
    pendingTemplates = import("./templateCatalog93").then((mod) =>
      mod.getAll93Templates(),
    );
  }
  return pendingTemplates;
}

export async function loadTemplateById(
  id: string,
): Promise<InteractiveDeck | undefined> {
  const templates = await loadAll93Templates();
  return templates.find((deck) => deck.id === id);
}
