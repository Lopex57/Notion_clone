import { bindOutsideDismiss, showFloatingMenuAt, showToast } from './utils.js';

/**
 * Manages sidebar resizing, collapsing, hierarchical page trees, favorites, and page context menu.
 */
export class SidebarController {
  /**
   * @param {import('./store.js').Store} store
   * @param {object} callbacks
   * @param {Function} callbacks.onPageSelected
   * @param {Function} callbacks.onOpenSearch
   * @param {Function} callbacks.onOpenTrash
   */
  constructor(store, { onPageSelected, onOpenSearch, onOpenTrash }) {
    this.store = store;
    this.onPageSelected = onPageSelected;
    this.onOpenSearch = onOpenSearch;
    this.onOpenTrash = onOpenTrash;
    this.contextPageId = null;

    this.initSidebarControls();
    this.initContextMenuActions();
  }

  initSidebarControls() {
    const sidebar = document.getElementById('sidebar');
    const resizer = document.getElementById('sidebar-resizer');
    const collapseBtn = document.getElementById('sidebar-collapse-btn');
    const openBtn = document.getElementById('sidebar-open-btn');

    if (this.store.data.sidebarWidth) {
      sidebar.style.width = `${this.store.data.sidebarWidth}px`;
    }
    if (this.store.data.sidebarCollapsed) {
      sidebar.classList.add('collapsed');
    }

    resizer.addEventListener('mousedown', () => {
      let isResizing = true;
      resizer.classList.add('is-resizing');
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      const onMouseMove = (moveEvent) => {
        if (!isResizing) return;
        const newWidth = Math.min(Math.max(moveEvent.clientX, 200), 520);
        sidebar.style.width = `${newWidth}px`;
        this.store.data.sidebarWidth = newWidth;
      };

      const onMouseUp = () => {
        isResizing = false;
        resizer.classList.remove('is-resizing');
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        this.store.saveDebounced();
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    });

    const toggleSidebar = () => {
      sidebar.classList.toggle('collapsed');
      this.store.data.sidebarCollapsed = sidebar.classList.contains('collapsed');
      this.store.saveDebounced();
    };

    collapseBtn.addEventListener('click', toggleSidebar);
    openBtn.addEventListener('click', toggleSidebar);

    document.getElementById('new-page-sidebar-btn').addEventListener('click', () => {
      this.createAndFocusNewPage(true);
    });

    document.getElementById('add-root-page-btn').addEventListener('click', () => {
      this.createAndFocusNewPage(false);
    });

    document.getElementById('trash-btn').addEventListener('click', () => this.onOpenTrash());
    document.getElementById('quick-search-btn').addEventListener('click', () => this.onOpenSearch());
  }

  createAndFocusNewPage(focusTitle = false, parentId = null) {
    this.store.createPage('Untitled', '📄', parentId);
    this.render();
    this.onPageSelected();
    if (focusTitle) {
      showToast('New page created');
      setTimeout(() => {
        document.getElementById('page-title-input')?.focus();
      }, 50);
    }
  }

  initContextMenuActions() {
    const actions = {
      'ctx-page-new-sub': () => {
        this.store.createPage('Untitled', '📄', this.contextPageId);
      },
      'ctx-page-favorite': () => {
        const page = this.store.data.pages[this.contextPageId];
        if (page) {
          page.isFavorite = !page.isFavorite;
          this.store.saveDebounced();
        }
      },
      'ctx-page-duplicate': () => {
        this.store.duplicatePage(this.contextPageId);
      },
      'ctx-page-rename': () => {
        const page = this.store.data.pages[this.contextPageId];
        if (!page) return;
        const newTitle = prompt('Rename page:', page.title);
        if (newTitle !== null) {
          page.title = newTitle;
          this.store.saveDebounced();
        }
      },
      'ctx-page-delete': () => {
        this.store.deletePage(this.contextPageId);
      }
    };

    Object.entries(actions).forEach(([elementId, handler]) => {
      document.getElementById(elementId).addEventListener('click', () => {
        if (!this.contextPageId) return;
        handler();
        this.render();
        this.onPageSelected();
      });
    });
  }

  render() {
    const pagesTree = document.getElementById('pages-tree');
    const favTree = document.getElementById('favorites-tree');
    const favSection = document.getElementById('favorites-section');
    const trashBadge = document.getElementById('trash-count-badge');

    pagesTree.innerHTML = '';
    favTree.innerHTML = '';

    const allPages = Object.values(this.store.data.pages);
    const nonTrash = allPages.filter((p) => !p.isTrash);
    const trashPages = allPages.filter((p) => p.isTrash);
    trashBadge.textContent = trashPages.length;

    const favorites = nonTrash.filter((p) => p.isFavorite);
    if (favorites.length > 0) {
      favSection.style.display = 'block';
      favorites.forEach((page) => favTree.appendChild(this.createPageElement(page, false)));
    } else {
      favSection.style.display = 'none';
    }

    const rootPages = nonTrash.filter((p) => !p.parentId);
    rootPages.forEach((page) => pagesTree.appendChild(this.createPageTree(page, nonTrash)));

    const active = this.store.getActivePage();
    if (active) {
      document.getElementById('favorite-toggle-btn').classList.toggle('active', Boolean(active.isFavorite));
    }
  }

  createPageTree(page, allNonTrash) {
    const wrap = document.createElement('div');
    wrap.className = 'page-item-wrap';

    const children = allNonTrash.filter((p) => p.parentId === page.id);
    wrap.appendChild(this.createPageElement(page, children.length > 0));

    if (children.length > 0 && page.expanded) {
      const childrenContainer = document.createElement('div');
      childrenContainer.className = 'page-children';
      children.forEach((child) => childrenContainer.appendChild(this.createPageTree(child, allNonTrash)));
      wrap.appendChild(childrenContainer);
    }

    return wrap;
  }

  createPageElement(page, hasChildren) {
    const item = document.createElement('div');
    item.className = `page-item${page.id === this.store.data.activePageId ? ' active' : ''}`;
    item.dataset.pageId = page.id;

    const toggle = document.createElement('button');
    toggle.className = `page-item-toggle${hasChildren ? (page.expanded ? ' expanded' : '') : ' empty'}`;
    toggle.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>`;
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      page.expanded = !page.expanded;
      this.store.saveDebounced();
      this.render();
    });

    const icon = document.createElement('span');
    icon.className = 'page-item-icon';
    icon.textContent = page.icon || '📄';

    const title = document.createElement('span');
    title.className = 'page-item-title';
    title.textContent = page.title || 'Untitled';

    const actions = document.createElement('div');
    actions.className = 'page-item-actions';

    const addSubBtn = document.createElement('button');
    addSubBtn.className = 'page-item-btn';
    addSubBtn.title = 'Add sub-page';
    addSubBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>`;
    addSubBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.createAndFocusNewPage(false, page.id);
    });

    const moreBtn = document.createElement('button');
    moreBtn.className = 'page-item-btn';
    moreBtn.title = 'Page options';
    moreBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>`;
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openPageContextMenu(e.clientX, e.clientY, page.id);
    });

    actions.append(addSubBtn, moreBtn);
    item.append(toggle, icon, title, actions);

    item.addEventListener('click', () => {
      if (this.store.setActivePage(page.id)) {
        this.render();
        this.onPageSelected();
      }
    });

    item.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.openPageContextMenu(e.clientX, e.clientY, page.id);
    });

    return item;
  }

  openPageContextMenu(x, y, pageId) {
    this.contextPageId = pageId;
    const page = this.store.data.pages[pageId];
    if (!page) return;

    const menu = document.getElementById('sidebar-context-menu');
    document.getElementById('ctx-favorite-label').textContent =
      page.isFavorite ? 'Remove from Favorites' : 'Add to Favorites';

    showFloatingMenuAt(menu, x, y, 220, 200);
    bindOutsideDismiss(menu);
  }
}
