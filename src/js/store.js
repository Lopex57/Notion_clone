import { STORAGE_KEY, SAMPLE_WORKSPACE } from './constants.js';
import { generateId, showSaveIndicator, showToast } from './utils.js';

/**
 * Central state store with localStorage persistence and undo/redo history.
 */
export class Store {
  /**
   * @param {Function} [onChange] Optional callback invoked after state restoration (undo/redo/reset).
   */
  constructor(onChange = null) {
    this.data = this.load();
    this.undoStack = [];
    this.redoStack = [];
    this.saveTimeout = null;
    this.onChange = onChange;
  }

  /**
   * Loads workspace state from localStorage or falls back to SAMPLE_WORKSPACE.
   * @returns {object}
   */
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.pages && Object.keys(parsed.pages).length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to load from localStorage:', e);
    }
    return structuredClone(SAMPLE_WORKSPACE);
  }

  /**
   * Persists workspace data to localStorage with a 500ms debounce.
   */
  saveDebounced() {
    showSaveIndicator(true);
    clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
        showSaveIndicator(false);
      } catch (e) {
        console.error('Failed to save to localStorage:', e);
        showToast('⚠️ Storage limit reached or error');
      }
    }, 500);
  }

  /**
   * Captures a snapshot of the active page's blocks and title for undo.
   */
  snapshot() {
    const activePage = this.getActivePage();
    if (!activePage) return;
    this.undoStack.push(this.createPageSnapshot(activePage));
    if (this.undoStack.length > 50) this.undoStack.shift();
    this.redoStack = [];
  }

  /**
   * Creates a deep copy snapshot of a page's editable state.
   * @param {object} page
   * @returns {object}
   */
  createPageSnapshot(page) {
    return structuredClone({
      pageId: page.id,
      blocks: page.blocks,
      title: page.title
    });
  }

  /**
   * Applies a snapshot onto the active page if IDs match.
   * @param {object} targetSnapshot
   * @param {string} toastMsg
   */
  applyHistoryStep(sourceStack, destStack, emptyMsg, toastMsg) {
    if (sourceStack.length === 0) {
      showToast(emptyMsg);
      return;
    }
    const activePage = this.getActivePage();
    if (!activePage) return;

    destStack.push(this.createPageSnapshot(activePage));
    const entry = sourceStack.pop();
    if (entry.pageId === activePage.id) {
      activePage.blocks = entry.blocks;
      activePage.title = entry.title;
      activePage.updatedAt = Date.now();
      this.saveDebounced();
      if (this.onChange) this.onChange();
      showToast(toastMsg);
    }
  }

  undo() {
    this.applyHistoryStep(this.undoStack, this.redoStack, 'Nothing to undo', 'Undone');
  }

  redo() {
    this.applyHistoryStep(this.redoStack, this.undoStack, 'Nothing to redo', 'Redone');
  }

  getActivePage() {
    return this.data.pages[this.data.activePageId] || null;
  }

  setActivePage(pageId) {
    const page = this.data.pages[pageId];
    if (page && !page.isTrash) {
      this.data.activePageId = pageId;
      this.saveDebounced();
      return true;
    }
    return false;
  }

  createPage(title = 'Untitled', icon = '📄', parentId = null) {
    const id = generateId('page');
    this.data.pages[id] = {
      id,
      title,
      icon,
      cover: null,
      parentId,
      isFavorite: false,
      isTrash: false,
      expanded: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      blocks: [{ id: generateId('b'), type: 'text', content: '', properties: {} }]
    };
    if (parentId && this.data.pages[parentId]) {
      this.data.pages[parentId].expanded = true;
    }
    this.setActivePage(id);
    this.saveDebounced();
    return id;
  }

  duplicatePage(pageId) {
    const source = this.data.pages[pageId];
    if (!source) return;
    const newId = generateId('page');
    const copy = structuredClone(source);
    copy.id = newId;
    copy.title = `${source.title} (Copy)`;
    copy.createdAt = Date.now();
    copy.updatedAt = Date.now();
    this.data.pages[newId] = copy;
    this.setActivePage(newId);
    this.saveDebounced();
    showToast('Page duplicated');
  }

  deletePage(pageId) {
    const page = this.data.pages[pageId];
    if (!page) return;
    page.isTrash = true;
    page.updatedAt = Date.now();

    if (this.data.activePageId === pageId) {
      const available = Object.values(this.data.pages).filter((p) => !p.isTrash);
      if (available.length > 0) {
        this.setActivePage(available[0].id);
      } else {
        this.createPage('Welcome', '👋', null);
      }
    }
    this.saveDebounced();
    showToast('Moved to Trash');
  }

  restorePage(pageId) {
    const page = this.data.pages[pageId];
    if (!page) return;
    page.isTrash = false;
    page.updatedAt = Date.now();
    this.setActivePage(pageId);
    this.saveDebounced();
    showToast('Page restored');
  }

  permanentDeletePage(pageId) {
    delete this.data.pages[pageId];
    this.saveDebounced();
    showToast('Page permanently deleted');
  }

  emptyTrash() {
    Object.keys(this.data.pages).forEach((id) => {
      if (this.data.pages[id].isTrash) {
        delete this.data.pages[id];
      }
    });
    this.saveDebounced();
    showToast('Trash emptied');
  }

  resetSample() {
    this.data = structuredClone(SAMPLE_WORKSPACE);
    this.undoStack = [];
    this.redoStack = [];
    this.saveDebounced();
    if (this.onChange) this.onChange();
    showToast('Workspace reset to sample');
  }
}
