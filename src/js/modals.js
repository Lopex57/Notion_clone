import { exportPageToMarkdown, exportWorkspaceJSON } from './exporter.js';
import { formatTimeAgo, showToast } from './utils.js';

/**
 * Manages top-bar controls, page options menu, quick find search modal, and trash modal.
 */
export class ModalsController {
  /**
   * @param {import('./store.js').Store} store
   * @param {object} callbacks
   * @param {Function} callbacks.onPageSelected
   * @param {Function} callbacks.onSidebarUpdated
   */
  constructor(store, { onPageSelected, onSidebarUpdated }) {
    this.store = store;
    this.onPageSelected = onPageSelected;
    this.onSidebarUpdated = onSidebarUpdated;

    this.initTheme();
    this.initTopBar();
    this.initSearchModal();
    this.initTrashModal();
  }

  initTheme() {
    const savedTheme = this.store.data.theme || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    this.updateThemeIcons(savedTheme);

    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      this.store.data.theme = next;
      this.store.saveDebounced();
      this.updateThemeIcons(next);
    });
  }

  updateThemeIcons(theme) {
    document.getElementById('theme-icon-sun').style.display = theme === 'dark' ? 'none' : 'block';
    document.getElementById('theme-icon-moon').style.display = theme === 'dark' ? 'block' : 'none';
  }

  initTopBar() {
    document.getElementById('undo-btn').addEventListener('click', () => this.store.undo());
    document.getElementById('redo-btn').addEventListener('click', () => this.store.redo());

    const favBtn = document.getElementById('favorite-toggle-btn');
    favBtn.addEventListener('click', () => {
      const page = this.store.getActivePage();
      if (!page) return;
      page.isFavorite = !page.isFavorite;
      this.store.saveDebounced();
      favBtn.classList.toggle('active', page.isFavorite);
      this.onSidebarUpdated();
      showToast(page.isFavorite ? 'Added to Favorites ⭐' : 'Removed from Favorites');
    });

    const moreBtn = document.getElementById('more-page-options-btn');
    const moreMenu = document.getElementById('page-options-menu');
    moreBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      moreMenu.style.display = moreMenu.style.display === 'block' ? 'none' : 'block';
    });

    document.addEventListener('click', () => {
      moreMenu.style.display = 'none';
    });

    document.getElementById('opt-export-md').addEventListener('click', () => {
      exportPageToMarkdown(this.store.getActivePage());
    });

    document.getElementById('opt-export-json').addEventListener('click', () => {
      exportWorkspaceJSON(this.store.data);
    });

    document.getElementById('opt-reset-sample').addEventListener('click', () => {
      if (confirm('Reset workspace to sample data? All your edits will be replaced.')) {
        this.store.resetSample();
      }
    });
  }

  initSearchModal() {
    const backdrop = document.getElementById('search-modal-backdrop');
    const input = document.getElementById('spotlight-search-input');

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.style.display = 'none';
    });
    input.addEventListener('input', () => {
      this.renderSearchResults(input.value);
    });
  }

  openSearchModal() {
    const backdrop = document.getElementById('search-modal-backdrop');
    backdrop.style.display = 'flex';
    const input = document.getElementById('spotlight-search-input');
    input.value = '';
    input.focus();
    this.renderSearchResults('');
  }

  renderSearchResults(query = '') {
    const list = document.getElementById('search-results-list');
    list.innerHTML = '';
    const q = query.toLowerCase().trim();

    const nonTrash = Object.values(this.store.data.pages).filter((p) => !p.isTrash);
    const results = [];

    nonTrash.forEach((page) => {
      let score = 0;
      let matchSnippet = '';

      if ((page.title || '').toLowerCase().includes(q)) {
        score += 10;
      }

      for (const block of page.blocks) {
        const content = (block.content || '').replace(/<[^>]*>/g, '');
        if (content.toLowerCase().includes(q)) {
          score += 2;
          if (!matchSnippet && q.length > 0) {
            const idx = content.toLowerCase().indexOf(q);
            matchSnippet = content.substring(Math.max(0, idx - 20), Math.min(content.length, idx + 50));
          }
        }
      }

      if (!q || score > 0) {
        results.push({ page, score, matchSnippet });
      }
    });

    results.sort((a, b) => b.score - a.score);

    if (results.length === 0) {
      list.innerHTML = `<div style="padding:24px; text-align:center; color:var(--text-tertiary); font-size:14px;">No results found for "${query}"</div>`;
      return;
    }

    results.forEach((res, idx) => {
      const item = document.createElement('div');
      item.className = `search-result-item${idx === 0 ? ' selected' : ''}`;
      item.innerHTML = `
        <span class="search-result-icon">${res.page.icon || '📄'}</span>
        <div class="search-result-info">
          <div class="search-result-title">${res.page.title || 'Untitled'}</div>
          <div class="search-result-snippet">${res.matchSnippet || formatTimeAgo(res.page.updatedAt)}</div>
        </div>
      `;

      item.addEventListener('click', () => {
        this.store.setActivePage(res.page.id);
        this.onSidebarUpdated();
        this.onPageSelected();
        document.getElementById('search-modal-backdrop').style.display = 'none';
      });

      list.appendChild(item);
    });
  }

  initTrashModal() {
    const backdrop = document.getElementById('trash-modal-backdrop');
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) backdrop.style.display = 'none';
    });
    document.getElementById('close-trash-btn').addEventListener('click', () => {
      backdrop.style.display = 'none';
    });
    document.getElementById('empty-trash-btn').addEventListener('click', () => {
      if (confirm('Permanently delete all pages in trash?')) {
        this.store.emptyTrash();
        this.renderTrashList();
        this.onSidebarUpdated();
      }
    });
  }

  openTrashModal() {
    document.getElementById('trash-modal-backdrop').style.display = 'flex';
    this.renderTrashList();
  }

  renderTrashList() {
    const list = document.getElementById('trash-list');
    list.innerHTML = '';

    const trashed = Object.values(this.store.data.pages).filter((p) => p.isTrash);
    if (trashed.length === 0) {
      list.innerHTML = '<div style="padding:30px; text-align:center; color:var(--text-tertiary);">Trash is currently empty</div>';
      return;
    }

    trashed.forEach((page) => {
      const item = document.createElement('div');
      item.className = 'trash-item';
      item.innerHTML = `
        <div class="trash-item-left">
          <span>${page.icon || '📄'}</span>
          <span style="font-weight:500;">${page.title || 'Untitled'}</span>
        </div>
        <div class="trash-item-actions">
          <button class="trash-action-btn restore-btn">Restore</button>
          <button class="trash-action-btn danger delete-btn">Delete</button>
        </div>
      `;

      item.querySelector('.restore-btn').addEventListener('click', () => {
        this.store.restorePage(page.id);
        this.renderTrashList();
        this.onSidebarUpdated();
        this.onPageSelected();
      });

      item.querySelector('.delete-btn').addEventListener('click', () => {
        this.store.permanentDeletePage(page.id);
        this.renderTrashList();
        this.onSidebarUpdated();
      });

      list.appendChild(item);
    });
  }
}
