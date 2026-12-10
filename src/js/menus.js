import {
  COVER_PRESETS,
  DEFAULT_BLOCK_PROPERTIES,
  EMOJI_LIST,
  INLINE_COLORS,
  SLASH_COMMANDS
} from './constants.js';
import {
  bindOutsideDismiss,
  focusBlockEditable,
  generateId,
  showFloatingMenuAt
} from './utils.js';

/**
 * Manages floating menus: slash palette, inline formatting toolbar, color popover,
 * block context menu, emoji picker, and cover image picker.
 */
export class MenusController {
  /**
   * @param {import('./store.js').Store} store
   * @param {object} callbacks
   * @param {Function} callbacks.onPageUpdated
   * @param {Function} callbacks.onSidebarUpdated
   */
  constructor(store, { onPageUpdated, onSidebarUpdated }) {
    this.store = store;
    this.onPageUpdated = onPageUpdated;
    this.onSidebarUpdated = onSidebarUpdated;

    this.activeSlashBlockId = null;
    this.filteredSlashCommands = [];
    this.selectedSlashIndex = 0;
    this.activeContextBlockId = null;

    this.initSlashMenu();
    this.initInlineToolbar();
    this.initBlockContextMenu();
  }

  // --- SLASH COMMAND PALETTE (/) ---
  initSlashMenu() {
    const input = document.getElementById('slash-search-input');
    input.addEventListener('input', () => {
      this.filterSlashCommands(input.value);
    });

    document.addEventListener('click', (e) => {
      const slashMenu = document.getElementById('slash-menu');
      if (!slashMenu.contains(e.target)) {
        this.closeSlashMenu();
      }
    });
  }

  openSlashMenu(targetElement, blockId, initialQuery = '') {
    const menu = document.getElementById('slash-menu');
    const rect = targetElement.getBoundingClientRect();

    let left = rect.left;
    let top = rect.bottom + 6;
    if (left + 320 > window.innerWidth) left = window.innerWidth - 330;
    if (top + 380 > window.innerHeight) top = rect.top - 390;

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
    menu.style.display = 'flex';

    this.activeSlashBlockId = blockId;
    const input = document.getElementById('slash-search-input');
    input.value = initialQuery;
    this.filterSlashCommands(initialQuery);
  }

  filterSlashCommands(query = '') {
    const list = document.getElementById('slash-items-list');
    list.innerHTML = '';
    const q = query.toLowerCase().trim();

    const filtered = SLASH_COMMANDS.filter(
      (c) => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.type.includes(q)
    );

    this.filteredSlashCommands = filtered;
    this.selectedSlashIndex = 0;

    if (filtered.length === 0) {
      list.innerHTML = '<div style="padding:14px; text-align:center; font-size:13px; color:var(--text-tertiary);">No matching commands</div>';
      return;
    }

    let currentGroup = '';
    filtered.forEach((cmd, idx) => {
      if (cmd.group !== currentGroup) {
        currentGroup = cmd.group;
        const groupHeader = document.createElement('div');
        groupHeader.className = 'slash-group-label';
        groupHeader.textContent = currentGroup;
        list.appendChild(groupHeader);
      }

      const item = document.createElement('div');
      item.className = `slash-item${idx === 0 ? ' selected' : ''}`;
      item.dataset.index = idx;
      item.innerHTML = `
        <div class="slash-item-icon-box">${cmd.icon}</div>
        <div class="slash-item-text">
          <div class="slash-item-title">${cmd.title}</div>
          <div class="slash-item-desc">${cmd.desc}</div>
        </div>
      `;

      item.addEventListener('click', () => this.executeSlashCommand(cmd.type));
      list.appendChild(item);
    });
  }

  handleSlashMenuKey(e) {
    if (!this.filteredSlashCommands || this.filteredSlashCommands.length === 0) return;
    const items = document.querySelectorAll('#slash-items-list .slash-item');
    const len = this.filteredSlashCommands.length;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.selectedSlashIndex = (this.selectedSlashIndex + 1) % len;
      this.updateSlashSelection(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.selectedSlashIndex = (this.selectedSlashIndex - 1 + len) % len;
      this.updateSlashSelection(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const chosen = this.filteredSlashCommands[this.selectedSlashIndex];
      if (chosen) this.executeSlashCommand(chosen.type);
    } else if (e.key === 'Escape') {
      this.closeSlashMenu();
    }
  }

  updateSlashSelection(items) {
    items.forEach((item, idx) => {
      const isSelected = idx === this.selectedSlashIndex;
      item.classList.toggle('selected', isSelected);
      if (isSelected) item.scrollIntoView({ block: 'nearest' });
    });
  }

  executeSlashCommand(type) {
    const page = this.store.getActivePage();
    if (!page) return;
    const block = page.blocks.find((b) => b.id === this.activeSlashBlockId);
    if (!block) return;

    this.store.snapshot();
    block.type = type;
    block.content = block.content.replace(/^\/[a-zA-Z0-9]*/, '');
    if (DEFAULT_BLOCK_PROPERTIES[type]) {
      block.properties = DEFAULT_BLOCK_PROPERTIES[type]();
    }

    this.store.saveDebounced();
    this.closeSlashMenu();
    this.onPageUpdated();
    focusBlockEditable(block.id, 0);
  }

  isSlashMenuOpen() {
    return document.getElementById('slash-menu').style.display === 'flex';
  }

  closeSlashMenu() {
    document.getElementById('slash-menu').style.display = 'none';
  }

  // --- INLINE FORMATTING TOOLBAR ---
  initInlineToolbar() {
    const toolbar = document.getElementById('inline-toolbar');
    const colorPopover = document.getElementById('color-popover');

    document.addEventListener('selectionchange', () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        toolbar.style.display = 'none';
        colorPopover.style.display = 'none';
        return;
      }

      const range = sel.getRangeAt(0);
      const container = range.commonAncestorContainer;
      const blockContent = container.nodeType === Node.TEXT_NODE ? container.parentElement : container;

      if (blockContent && blockContent.closest('.block-editable')) {
        const rect = range.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          toolbar.style.display = 'flex';
          toolbar.style.left = `${Math.max(10, rect.left + rect.width / 2 - 130)}px`;
          toolbar.style.top = `${Math.max(10, rect.top - 42)}px`;
        }
      } else {
        toolbar.style.display = 'none';
      }
    });

    toolbar.querySelectorAll('.toolbar-btn[data-command]').forEach((btn) => {
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        document.execCommand(btn.dataset.command, false, null);
      });
    });

    document.getElementById('toolbar-code-btn').addEventListener('mousedown', (e) => {
      e.preventDefault();
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const selectedText = range.extractContents();
        const codeEl = document.createElement('code');
        Object.assign(codeEl.style, {
          background: 'var(--bg-tag)',
          padding: '2px 4px',
          borderRadius: '3px',
          fontFamily: 'var(--font-mono)',
          fontSize: '85%'
        });
        codeEl.appendChild(selectedText);
        range.insertNode(codeEl);
      }
    });

    document.getElementById('toolbar-link-btn').addEventListener('mousedown', (e) => {
      e.preventDefault();
      const url = prompt('Enter link URL (e.g. https://google.com):');
      if (url) {
        document.execCommand('createLink', false, url);
      }
    });

    this.initColorPopover();
  }

  initColorPopover() {
    const colorBtn = document.getElementById('toolbar-color-btn');
    const popover = document.getElementById('color-popover');
    const textGrid = document.getElementById('text-colors-grid');
    const bgGrid = document.getElementById('bg-colors-grid');

    const createSwatch = (colorName, styleProp, value, label, execCmd) => {
      const btn = document.createElement('button');
      btn.className = 'color-dot-btn';
      btn.style[styleProp] = value;
      btn.textContent = label;
      btn.title = colorName;
      btn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        document.execCommand(execCmd, false, value);
        popover.style.display = 'none';
      });
      return btn;
    };

    INLINE_COLORS.forEach((c) => {
      textGrid.appendChild(createSwatch(c.name, 'color', c.text, 'A', 'foreColor'));
      bgGrid.appendChild(createSwatch(c.name, 'background', c.bg, '■', 'hiliteColor'));
    });

    colorBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      const rect = colorBtn.getBoundingClientRect();
      popover.style.display = popover.style.display === 'flex' ? 'none' : 'flex';
      popover.style.left = `${rect.left}px`;
      popover.style.top = `${rect.bottom + 6}px`;
    });
  }

  // --- BLOCK CONTEXT MENU (⠿) ---
  initBlockContextMenu() {
    const menu = document.getElementById('block-context-menu');

    document.getElementById('block-menu-delete').addEventListener('click', () => {
      if (!this.activeContextBlockId) return;
      this.store.snapshot();
      const page = this.store.getActivePage();
      if (!page) return;
      page.blocks = page.blocks.filter((b) => b.id !== this.activeContextBlockId);
      this.store.saveDebounced();
      this.onPageUpdated();
      menu.style.display = 'none';
    });

    document.getElementById('block-menu-duplicate').addEventListener('click', () => {
      if (!this.activeContextBlockId) return;
      this.store.snapshot();
      const page = this.store.getActivePage();
      if (!page) return;
      const idx = page.blocks.findIndex((b) => b.id === this.activeContextBlockId);
      if (idx >= 0) {
        const copy = structuredClone(page.blocks[idx]);
        copy.id = generateId('b');
        page.blocks.splice(idx + 1, 0, copy);
        this.store.saveDebounced();
        this.onPageUpdated();
      }
      menu.style.display = 'none';
    });
  }

  openBlockContextMenu(x, y, blockId) {
    this.activeContextBlockId = blockId;
    const menu = document.getElementById('block-context-menu');
    showFloatingMenuAt(menu, x, y, 240, 260);

    const turnIntoContainer = document.getElementById('turn-into-list');
    turnIntoContainer.innerHTML = '';
    SLASH_COMMANDS.forEach((cmd) => {
      const item = document.createElement('div');
      item.className = 'menu-item';
      item.innerHTML = `<span style="font-size:13px; width:20px;">${cmd.icon}</span> <span>${cmd.title}</span>`;
      item.addEventListener('click', () => {
        this.convertBlockType(blockId, cmd.type);
        menu.style.display = 'none';
      });
      turnIntoContainer.appendChild(item);
    });

    bindOutsideDismiss(menu);
  }

  convertBlockType(blockId, newType) {
    this.store.snapshot();
    const page = this.store.getActivePage();
    if (!page) return;
    const block = page.blocks.find((b) => b.id === blockId);
    if (!block) return;

    block.type = newType;
    if (DEFAULT_BLOCK_PROPERTIES[newType]) {
      block.properties = DEFAULT_BLOCK_PROPERTIES[newType]();
    }
    this.store.saveDebounced();
    this.onPageUpdated();
  }

  // --- EMOJI & COVER PICKERS ---
  openEmojiPicker(x, y, onSelect) {
    const modal = document.getElementById('emoji-picker-modal');
    showFloatingMenuAt(modal, x, y, 340, 380);

    const grid = document.getElementById('emoji-grid');
    grid.innerHTML = '';

    EMOJI_LIST.forEach((emoji) => {
      const btn = document.createElement('div');
      btn.className = 'emoji-btn';
      btn.textContent = emoji;
      btn.addEventListener('click', () => {
        onSelect(emoji);
        modal.style.display = 'none';
      });
      grid.appendChild(btn);
    });

    document.getElementById('random-emoji-btn').onclick = () => {
      const rand = EMOJI_LIST[Math.floor(Math.random() * EMOJI_LIST.length)];
      onSelect(rand);
      modal.style.display = 'none';
    };

    document.getElementById('remove-emoji-btn').onclick = () => {
      onSelect(null);
      modal.style.display = 'none';
    };

    bindOutsideDismiss(modal);
  }

  openCoverPicker() {
    const modal = document.getElementById('cover-picker-modal');
    modal.style.display = 'flex';
    modal.style.left = `${Math.max(20, (window.innerWidth - 440) / 2)}px`;
    modal.style.top = '120px';

    const applyCover = (url) => {
      const page = this.store.getActivePage();
      if (!page) return;
      page.cover = url;
      page.updatedAt = Date.now();
      this.store.saveDebounced();
      this.onPageUpdated();
      modal.style.display = 'none';
    };

    const grid = document.getElementById('cover-presets-grid');
    grid.innerHTML = '';
    COVER_PRESETS.forEach((url) => {
      const thumb = document.createElement('div');
      thumb.className = 'cover-preset-thumb';
      thumb.style.backgroundImage = `url('${url}')`;
      thumb.addEventListener('click', () => applyCover(url));
      grid.appendChild(thumb);
    });

    document.getElementById('cover-custom-submit-btn').onclick = () => {
      const url = document.getElementById('cover-custom-url-input').value.trim();
      if (url) applyCover(url);
    };

    bindOutsideDismiss(modal, true);
  }
}
