Read `CLAUDE.md` and all files under `specs/`.

Your task is to build the MVP in small, working increments.

Execution order:
1. Scaffold the Electron + React + TypeScript + Vite project structure.
2. Implement the floating widget window with right-click always-on-top toggle and persisted position.
3. Implement the speech bubble and remaining count.
4. Implement today's compact todo popup opened by single-click.
5. Implement double-click behavior to open the full main window.
6. Implement the calendar + selected date layout.
7. Implement per-date todo persistence.
8. Implement character state transition logic.
9. Implement drag-and-drop move/copy using Ctrl modifier.
10. Polish and refactor.

Important:
- Do not skip ahead.
- After each step, summarize files changed and what remains.
- Prefer SQLite, but if it blocks MVP, isolate persistence behind a repository and use JSON first.
- Use placeholder assets if image files are missing.
- Keep business logic out of components.
- Create types and domain models first.