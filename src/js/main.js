import { EditorController } from './editor.js';
import { MenusController } from './menus.js';
import { ModalsController } from './modals.js';
import { registerKeyboardShortcuts } from './shortcuts.js';
import { SidebarController } from './sidebar.js';
import { Store } from './store.js';

/**
 * Application entry point wiring Store and UI controllers together.
 */
class NotionApp {
  constructor() {
    this.store = new Store(() => this.refreshAll());

    this.menus = new MenusController(this.store, {
      onPageUpdated: () => this.editor.renderActivePage(),
      onSidebarUpdated: () => this.sidebar.render()
    });

    this.editor = new EditorController(this.store, this.menus, () => this.sidebar.render());

    this.modals = new ModalsController(this.store, {
      onPageSelected: () => this.editor.renderActivePage(),
      onSidebarUpdated: () => this.sidebar.render()
    });

    this.sidebar = new SidebarController(this.store, {
      onPageSelected: () => this.editor.renderActivePage(),
      onOpenSearch: () => this.modals.openSearchModal(),
      onOpenTrash: () => this.modals.openTrashModal()
    });

    registerKeyboardShortcuts({
      store: this.store,
      editor: this.editor,
      menus: this.menus,
      modals: this.modals,
      sidebar: this.sidebar
    });

    this.refreshAll();
  }

  refreshAll() {
    this.sidebar.render();
    this.editor.renderActivePage();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.notionApp = new NotionApp();
});
