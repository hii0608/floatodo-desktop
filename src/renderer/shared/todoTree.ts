import type { Todo } from '../../shared/types'

export interface TodoNode {
  todo:     Todo
  children: Todo[]
}

/**
 * Builds a two-level tree from a flat Todo[].
 * Orphaned children (parent not in list) are promoted to top-level.
 */
export function buildTree(todos: Todo[]): TodoNode[] {
  const byId     = new Map(todos.map((t) => [t.id, t]))
  const childMap = new Map<string, Todo[]>()

  for (const t of todos) {
    if (t.parentId && byId.has(t.parentId)) {
      const arr = childMap.get(t.parentId) ?? []
      arr.push(t)
      childMap.set(t.parentId, arr)
    }
  }

  const roots: TodoNode[] = []
  for (const t of todos) {
    if (!t.parentId || !byId.has(t.parentId)) {
      roots.push({ todo: t, children: childMap.get(t.id) ?? [] })
    }
  }
  return roots
}

// ── Drag MIME types ───────────────────────────────────────────────────────────

/** Drop onto a calendar cell → move/copy to another date. Always set. */
export const MIME_DATE     = 'application/floatodo'

/**
 * Drop onto a todo row → reparent (make child of that todo).
 * Only set when the dragged todo has NO children.
 * This prevents a category (parent with children) from being nested under
 * another todo, which would orphan its children.
 */
export const MIME_REPARENT = 'application/floatodo-reparent'

/**
 * Encode drag payload.
 * @param hasChildren - pass true if this todo already has children (category).
 *   Categories can still be moved between dates (MIME_DATE) but cannot be
 *   reparented into another todo (MIME_REPARENT is omitted).
 */
export function encodeDragPayload(
  todo: Todo,
  hasChildren: boolean,
  e: { dataTransfer: DataTransfer },
): void {
  const payload = JSON.stringify({ id: todo.id, date: todo.date })
  e.dataTransfer.setData(MIME_DATE, payload)
  e.dataTransfer.effectAllowed = 'copyMove'
  if (!hasChildren) {
    e.dataTransfer.setData(MIME_REPARENT, payload)
  }
}

export function decodeDragPayload(
  e: { dataTransfer: DataTransfer },
  mime: string,
): { id: string; date: string } | null {
  try { return JSON.parse(e.dataTransfer.getData(mime)) }
  catch { return null }
}
