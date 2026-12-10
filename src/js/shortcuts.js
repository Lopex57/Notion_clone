import { showToast } from './utils.js';

const BLOCK_TYPE_SHORTCUTS = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'todo',
  5: 'bullet',
  6: 'number'
};

/**
 * Registers global keyboard shortcuts for navigation, undo/redo, page creation, and block conversion.
 * @param {object} deps
 * @param {import('./store.js').Store} deps.store
 * @param {import('./editor.js').EditorController} deps.editor
 * @param {import('./menus.js').MenusController} deps.menus
 * @param {import('./modals.js').ModalsController} deps.modals
 * @param {import('./sidebar.js').SidebarController} deps.sidebar
 */
export function registerKeyboardShortcuts({ store, editor, menus, modals, sidebar }) {
  window.addEventListener('keydown', (e) => {
    const isCtrl = e.ctrlKey || e.metaKey;
    if (!isCtrl) return;

    if (e.key === '\\') {
      e.preventDefault();
      document.getElementById('sidebar-collapse-btn').click();
      return;
    }

    const key = e.key.toLowerCase();

    if (key === 'p' || key === 'k') {
      e.preventDefault();
      modals.openSearchModal();
      return;
    }

    if (!e.shiftKey && key === 'n') {
      e.preventDefault();
      store.createPage();
      sidebar.render();
      editor.renderActivePage();
      showToast('New page created');
      return;
    }

    if (e.shiftKey && key === 'n') {
      e.preventDefault();
      const curr = store.getActivePage();
      if (curr) {
        store.createPage('Untitled', '📄', curr.id);
        sidebar.render();
        editor.renderActivePage();
        showToast('Sub-page created');
      }
      return;
    }

    if (e.key === '/') {
      e.preventDefault();
      const activeEl = document.activeElement;
      const row = activeEl?.closest('.block-row');
      if (row) {
        menus.openSlashMenu(activeEl, row.dataset.id);
      }
      return;
    }

    if (key === 'z') {
      e.preventDefault();
      if (e.shiftKey) store.redo();
      else store.undo();
      return;
    }

    if (key === 'y') {
      e.preventDefault();
      store.redo();
      return;
    }

    if (e.shiftKey && editor.activeBlockId && BLOCK_TYPE_SHORTCUTS[e.key]) {
      e.preventDefault();
      menus.convertBlockType(editor.activeBlockId, BLOCK_TYPE_SHORTCUTS[e.key]);
    }
  });
}
