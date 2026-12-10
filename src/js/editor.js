import { BLOCK_PLACEHOLDERS, CODE_LANGUAGES, PAGE_TEMPLATES } from './constants.js';
import {
  focusBlockEditable,
  formatTimeAgo,
  generateId,
  getCaretOffset,
  setCaretPosition,
  showToast
} from './utils.js';

/**
 * Manages active page rendering, breadcrumbs, block canvas, drag-and-drop, and editing events.
 */
export class EditorController {
  /**
   * @param {import('./store.js').Store} store
   * @param {import('./menus.js').MenusController} menus
   * @param {Function} onSidebarUpdated
   */
  constructor(store, menus, onSidebarUpdated) {
    this.store = store;
    this.menus = menus;
    this.onSidebarUpdated = onSidebarUpdated;

    this.activeBlockId = null;
    this.draggedBlockId = null;

    this.initHeaderControls();
  }

  initHeaderControls() {
    const titleInput = document.getElementById('page-title-input');
    titleInput.addEventListener('input', () => {
      const page = this.store.getActivePage();
      if (!page) return;
      page.title = titleInput.innerText;
      page.updatedAt = Date.now();
      this.store.saveDebounced();
      this.onSidebarUpdated();
      this.renderBreadcrumbs(page);
    });

    titleInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const page = this.store.getActivePage();
        if (page && page.blocks.length > 0) {
          const firstEditable = document.querySelector('.block-row .block-editable');
          if (firstEditable) setCaretPosition(firstEditable, 0);
        }
      }
    });

    document.getElementById('canvas-bottom-pad').addEventListener('click', () => {
      const page = this.store.getActivePage();
      if (!page) return;
      const lastBlock = page.blocks[page.blocks.length - 1];
      if (lastBlock && lastBlock.type === 'text' && !lastBlock.content) {
        const el = document.querySelector(`.block-row[data-id="${lastBlock.id}"] .block-editable`);
        if (el) setCaretPosition(el);
      } else {
        const newBlock = {
          id: generateId('b'),
          type: 'text',
          content: '',
          properties: {}
        };
        page.blocks.push(newBlock);
        this.store.saveDebounced();
        this.renderActivePage();
        focusBlockEditable(newBlock.id, 0);
      }
    });

    document.getElementById('page-icon-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.menus.openEmojiPicker(e.clientX, e.clientY, (emoji) => {
        const page = this.store.getActivePage();
        if (!page) return;
        page.icon = emoji;
        page.updatedAt = Date.now();
        this.store.saveDebounced();
        this.renderActivePage();
        this.onSidebarUpdated();
      });
    });

    document.getElementById('add-icon-prompt-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      const page = this.store.getActivePage();
      if (!page) return;
      page.icon = '📄';
      this.store.saveDebounced();
      this.renderActivePage();
      this.onSidebarUpdated();
    });

    const openCoverModal = (e) => {
      e.stopPropagation();
      this.menus.openCoverPicker();
    };
    document.getElementById('add-cover-prompt-btn').addEventListener('click', openCoverModal);
    document.getElementById('change-cover-btn').addEventListener('click', openCoverModal);

    document.getElementById('remove-cover-btn').addEventListener('click', () => {
      const page = this.store.getActivePage();
      if (!page) return;
      page.cover = null;
      page.updatedAt = Date.now();
      this.store.saveDebounced();
      this.renderActivePage();
    });
  }

  renderActivePage() {
    const page = this.store.getActivePage();
    if (!page) return;

    this.renderBreadcrumbs(page);

    const coverEl = document.getElementById('page-cover');
    const addCoverPrompt = document.getElementById('add-cover-prompt-btn');
    if (page.cover) {
      coverEl.style.backgroundImage = `url('${page.cover}')`;
      coverEl.classList.add('has-cover');
      addCoverPrompt.style.display = 'none';
    } else {
      coverEl.classList.remove('has-cover');
      coverEl.style.backgroundImage = '';
      addCoverPrompt.style.display = 'flex';
    }

    const iconBtn = document.getElementById('page-icon-btn');
    const addIconPrompt = document.getElementById('add-icon-prompt-btn');
    if (page.icon) {
      iconBtn.textContent = page.icon;
      iconBtn.style.display = 'inline-flex';
      addIconPrompt.style.display = 'none';
    } else {
      iconBtn.style.display = 'none';
      addIconPrompt.style.display = 'flex';
    }

    document.getElementById('page-title-input').innerText = page.title || '';
    document.getElementById('page-last-edited').textContent = `Edited ${formatTimeAgo(page.updatedAt)}`;

    this.renderBlocks(page.blocks);
    this.updateWordStats();
  }

  renderBreadcrumbs(page) {
    const container = document.getElementById('breadcrumbs-container');
    container.innerHTML = '';

    const crumbs = [];
    let curr = page;
    while (curr) {
      crumbs.unshift(curr);
      curr = curr.parentId ? this.store.data.pages[curr.parentId] : null;
    }

    const ws = document.createElement('span');
    ws.className = 'breadcrumb-item';
    ws.innerHTML = '<span>Workspace</span>';
    container.appendChild(ws);

    crumbs.forEach((p, idx) => {
      const sep = document.createElement('span');
      sep.className = 'breadcrumb-sep';
      sep.textContent = '/';
      container.appendChild(sep);

      const item = document.createElement('span');
      item.className = 'breadcrumb-item';
      item.innerHTML = `<span>${p.icon || '📄'}</span><span>${p.title || 'Untitled'}</span>`;
      if (idx < crumbs.length - 1) {
        item.addEventListener('click', () => {
          this.store.setActivePage(p.id);
          this.onSidebarUpdated();
          this.renderActivePage();
        });
      }
      container.appendChild(item);
    });
  }

  renderBlocks(blocks) {
    const container = document.getElementById('blocks-container');
    container.innerHTML = '';

    if (!blocks || blocks.length === 0) {
      container.appendChild(this.createEmptyStarterElement());
      return;
    }

    blocks.forEach((block) => {
      container.appendChild(this.createBlockElement(block));
    });
  }

  createEmptyStarterElement() {
    const wrap = document.createElement('div');
    wrap.className = 'empty-page-starter';
    wrap.innerHTML = `
      <div class="starter-header">Get started with a template or start typing:</div>
      <div class="starter-cards">
        <div class="starter-card" data-template="empty">
          <span class="starter-card-icon">📄</span>
          <span class="starter-card-title">Empty page</span>
        </div>
        <div class="starter-card" data-template="todo">
          <span class="starter-card-icon">✅</span>
          <span class="starter-card-title">To-Do List</span>
        </div>
        <div class="starter-card" data-template="notes">
          <span class="starter-card-icon">📝</span>
          <span class="starter-card-title">Meeting Notes</span>
        </div>
        <div class="starter-card" data-template="code">
          <span class="starter-card-icon">💻</span>
          <span class="starter-card-title">Technical Spec</span>
        </div>
      </div>
    `;

    wrap.querySelectorAll('.starter-card').forEach((card) => {
      card.addEventListener('click', () => this.applyPageTemplate(card.dataset.template));
    });

    return wrap;
  }

  applyPageTemplate(templateName) {
    const page = this.store.getActivePage();
    if (!page) return;
    this.store.snapshot();

    const templateBlocks = PAGE_TEMPLATES[templateName] || PAGE_TEMPLATES.empty;
    page.blocks = templateBlocks.map((tpl) => ({
      id: generateId('b'),
      type: tpl.type,
      content: tpl.content,
      properties: tpl.properties ? structuredClone(tpl.properties) : {}
    }));

    page.updatedAt = Date.now();
    this.store.saveDebounced();
    this.renderActivePage();
  }

  createBlockElement(block) {
    const row = document.createElement('div');
    row.className = 'block-row';
    row.dataset.id = block.id;
    row.dataset.type = block.type;
    if (block.type === 'todo' && block.properties?.checked) {
      row.classList.add('is-checked');
    }
    if (block.properties?.indentLevel) {
      row.style.paddingLeft = `${block.properties.indentLevel * 24}px`;
    }

    const gutter = document.createElement('div');
    gutter.className = 'block-gutter';

    const addBtn = document.createElement('button');
    addBtn.className = 'block-handle-btn';
    addBtn.title = 'Click to add a block below';
    addBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>`;
    addBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.insertBlockAfter(block.id, 'text');
    });

    const dragHandle = document.createElement('div');
    dragHandle.className = 'block-handle-btn block-handle-drag';
    dragHandle.title = 'Drag to move or click for options';
    dragHandle.draggable = true;
    dragHandle.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="4" r="1.5"/><circle cx="16" cy="4" r="1.5"/><circle cx="8" cy="12" r="1.5"/><circle cx="16" cy="12" r="1.5"/><circle cx="8" cy="20" r="1.5"/><circle cx="16" cy="20" r="1.5"/></svg>`;

    dragHandle.addEventListener('dragstart', (e) => {
      this.draggedBlockId = block.id;
      row.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', block.id);
    });

    dragHandle.addEventListener('dragend', () => {
      this.draggedBlockId = null;
      row.classList.remove('is-dragging');
      document.querySelectorAll('.block-row').forEach((r) => {
        r.classList.remove('drag-over-top', 'drag-over-bottom');
      });
    });

    dragHandle.addEventListener('click', (e) => {
      e.stopPropagation();
      this.menus.openBlockContextMenu(e.clientX, e.clientY, block.id);
    });

    gutter.append(addBtn, dragHandle);
    row.appendChild(gutter);

    const body = document.createElement('div');
    body.className = 'block-body';
    this.renderBlockBodyContent(body, block, row);
    row.appendChild(body);

    row.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (!this.draggedBlockId || this.draggedBlockId === block.id) return;
      const rect = row.getBoundingClientRect();
      const isTop = e.clientY < rect.top + rect.height / 2;
      row.classList.toggle('drag-over-top', isTop);
      row.classList.toggle('drag-over-bottom', !isTop);
    });

    row.addEventListener('dragleave', () => {
      row.classList.remove('drag-over-top', 'drag-over-bottom');
    });

    row.addEventListener('drop', (e) => {
      e.preventDefault();
      const targetId = block.id;
      const sourceId = this.draggedBlockId;
      const isTop = row.classList.contains('drag-over-top');
      row.classList.remove('drag-over-top', 'drag-over-bottom');
      if (sourceId && sourceId !== targetId) {
        this.reorderBlocks(sourceId, targetId, isTop);
      }
    });

    return row;
  }

  createEditableDiv(block, placeholder, extraClass = '', isRawCode = false) {
    const el = document.createElement('div');
    el.className = `block-editable${extraClass ? ` ${extraClass}` : ''}`;
    el.contentEditable = 'true';
    el.spellcheck = !isRawCode;
    if (isRawCode) {
      el.innerText = block.content || '';
    } else {
      el.innerHTML = block.content;
    }
    el.dataset.placeholder = placeholder;
    this.bindEditableEvents(el, block, isRawCode);
    return el;
  }

  renderBlockBodyContent(body, block, row) {
    switch (block.type) {
      case 'h1':
      case 'h2':
      case 'h3':
      case 'text':
      case 'quote': {
        const placeholder = BLOCK_PLACEHOLDERS[block.type] || BLOCK_PLACEHOLDERS.text;
        body.appendChild(this.createEditableDiv(block, placeholder));
        break;
      }

      case 'todo': {
        const wrap = document.createElement('div');
        wrap.className = 'todo-content-wrap';

        const checkbox = document.createElement('div');
        checkbox.className = `todo-checkbox${block.properties?.checked ? ' checked' : ''}`;
        checkbox.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="20 6 9 17 4 12"/></svg>';
        checkbox.addEventListener('click', (e) => {
          e.stopPropagation();
          this.store.snapshot();
          block.properties = block.properties || {};
          block.properties.checked = !block.properties.checked;
          checkbox.classList.toggle('checked', block.properties.checked);
          row.classList.toggle('is-checked', block.properties.checked);
          this.store.saveDebounced();
        });

        wrap.append(checkbox, this.createEditableDiv(block, 'To-do'));
        body.appendChild(wrap);
        break;
      }

      case 'bullet': {
        const wrap = document.createElement('div');
        wrap.className = 'bullet-content-wrap';
        const dot = document.createElement('div');
        dot.className = 'bullet-dot';
        wrap.append(dot, this.createEditableDiv(block, 'List item'));
        body.appendChild(wrap);
        break;
      }

      case 'number': {
        const wrap = document.createElement('div');
        wrap.className = 'number-content-wrap';

        const page = this.store.getActivePage();
        let idx = 1;
        if (page) {
          const bIdx = page.blocks.findIndex((b) => b.id === block.id);
          for (let i = bIdx - 1; i >= 0; i--) {
            if (page.blocks[i].type === 'number') idx++;
            else break;
          }
        }

        const numSpan = document.createElement('span');
        numSpan.className = 'number-index';
        numSpan.textContent = `${idx}.`;

        wrap.append(numSpan, this.createEditableDiv(block, 'List item'));
        body.appendChild(wrap);
        break;
      }

      case 'toggle': {
        const wrap = document.createElement('div');
        wrap.className = 'toggle-content-wrap';

        const header = document.createElement('div');
        header.className = 'toggle-header';

        const chevron = document.createElement('div');
        chevron.className = `toggle-chevron${block.properties?.open ? ' open' : ''}`;
        chevron.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m9 18 6-6-6-6"/></svg>';

        header.append(chevron, this.createEditableDiv(block, 'Toggle list'));

        const toggleBody = document.createElement('div');
        toggleBody.className = `toggle-body${block.properties?.open ? ' open' : ''}`;

        const subEditable = document.createElement('div');
        subEditable.className = 'block-editable';
        subEditable.contentEditable = 'true';
        subEditable.innerHTML = block.properties?.subContent || '';
        subEditable.dataset.placeholder = 'Empty toggle. Type something inside...';
        subEditable.addEventListener('input', () => {
          block.properties = block.properties || {};
          block.properties.subContent = subEditable.innerHTML;
          this.store.saveDebounced();
        });
        toggleBody.appendChild(subEditable);

        chevron.addEventListener('click', (e) => {
          e.stopPropagation();
          block.properties = block.properties || {};
          block.properties.open = !block.properties.open;
          chevron.classList.toggle('open', block.properties.open);
          toggleBody.classList.toggle('open', block.properties.open);
          this.store.saveDebounced();
        });

        wrap.append(header, toggleBody);
        body.appendChild(wrap);
        break;
      }

      case 'callout': {
        const box = document.createElement('div');
        box.className = 'callout-box';

        const iconSpan = document.createElement('span');
        iconSpan.className = 'callout-icon';
        iconSpan.textContent = block.properties?.icon || '💡';
        iconSpan.title = 'Click to change icon';
        iconSpan.addEventListener('click', (e) => {
          e.stopPropagation();
          this.menus.openEmojiPicker(e.clientX, e.clientY, (selectedEmoji) => {
            this.store.snapshot();
            block.properties = block.properties || {};
            block.properties.icon = selectedEmoji;
            iconSpan.textContent = selectedEmoji;
            this.store.saveDebounced();
          });
        });

        box.append(iconSpan, this.createEditableDiv(block, 'Callout message', 'callout-text'));
        body.appendChild(box);
        break;
      }

      case 'code': {
        const box = document.createElement('div');
        box.className = 'code-box';

        const header = document.createElement('div');
        header.className = 'code-header';

        const langSelect = document.createElement('select');
        langSelect.className = 'code-lang-select';
        CODE_LANGUAGES.forEach((lang) => {
          const opt = document.createElement('option');
          opt.value = lang;
          opt.textContent = lang.toUpperCase();
          if (block.properties?.language === lang) opt.selected = true;
          langSelect.appendChild(opt);
        });
        langSelect.addEventListener('change', () => {
          block.properties = block.properties || {};
          block.properties.language = langSelect.value;
          this.store.saveDebounced();
        });

        const copyBtn = document.createElement('button');
        copyBtn.className = 'code-copy-btn';
        copyBtn.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> <span>Copy</span>';
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(block.content || '').then(() => {
            showToast('Code copied to clipboard! 📋');
          });
        });

        header.append(langSelect, copyBtn);
        box.append(header, this.createEditableDiv(block, '// Enter code snippet...', 'code-editable', true));
        body.appendChild(box);
        break;
      }

      case 'divider': {
        const hr = document.createElement('div');
        hr.className = 'divider-line';
        body.appendChild(hr);
        break;
      }

      case 'image': {
        const wrap = document.createElement('div');
        wrap.className = 'image-box';

        if (block.properties?.url) {
          const view = document.createElement('div');
          view.className = 'image-view-wrap';
          const img = document.createElement('img');
          img.src = block.properties.url;
          img.alt = block.properties.caption || 'Embedded image';
          img.loading = 'lazy';
          view.appendChild(img);

          const captionInput = document.createElement('input');
          captionInput.className = 'image-caption-input';
          captionInput.placeholder = 'Add a caption...';
          captionInput.value = block.properties.caption || '';
          captionInput.addEventListener('input', () => {
            block.properties.caption = captionInput.value;
            this.store.saveDebounced();
          });

          wrap.append(view, captionInput);
        } else {
          const inputWrap = document.createElement('div');
          inputWrap.className = 'image-input-wrap';
          inputWrap.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
            <input type="text" class="image-input-field" placeholder="Paste an image URL (e.g. https://...)...">
            <button class="image-submit-btn">Embed Image</button>
          `;
          const inputField = inputWrap.querySelector('.image-input-field');
          const submitBtn = inputWrap.querySelector('.image-submit-btn');

          const submitUrl = () => {
            const url = inputField.value.trim();
            if (url) {
              this.store.snapshot();
              block.properties = block.properties || {};
              block.properties.url = url;
              this.store.saveDebounced();
              this.renderActivePage();
            }
          };

          submitBtn.addEventListener('click', submitUrl);
          inputField.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submitUrl();
            }
          });
          wrap.appendChild(inputWrap);
        }

        body.appendChild(wrap);
        break;
      }
    }
  }

  bindEditableEvents(el, block, isRawCode = false) {
    el.addEventListener('focus', () => {
      this.activeBlockId = block.id;
    });

    el.addEventListener('input', () => {
      block.content = isRawCode ? el.innerText : el.innerHTML;
      this.store.saveDebounced();
      this.updateWordStats();

      const text = el.innerText;
      if (text.startsWith('/')) {
        this.menus.openSlashMenu(el, block.id, text.slice(1));
      } else {
        this.menus.closeSlashMenu();
      }
    });

    el.addEventListener('keydown', (e) => {
      if (this.menus.isSlashMenuOpen()) {
        if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape'].includes(e.key)) {
          this.menus.handleSlashMenuKey(e);
          return;
        }
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        this.store.snapshot();
        block.properties = block.properties || {};
        const currentIndent = block.properties.indentLevel || 0;
        block.properties.indentLevel = e.shiftKey
          ? Math.max(0, currentIndent - 1)
          : Math.min(4, currentIndent + 1);
        this.store.saveDebounced();
        const row = document.querySelector(`.block-row[data-id="${block.id}"]`);
        if (row) row.style.paddingLeft = `${block.properties.indentLevel * 24}px`;
        return;
      }

      if (e.key === 'Enter' && !e.shiftKey) {
        if (isRawCode) return;
        e.preventDefault();
        this.handleEnterKey(el, block);
        return;
      }

      if (e.key === 'Backspace') {
        this.handleBackspaceKey(el, block, e);
        return;
      }

      if (e.key === 'ArrowUp' && getCaretOffset(el) === 0) {
        this.focusAdjacentBlock(block.id, -1);
      } else if (e.key === 'ArrowDown' && getCaretOffset(el) >= el.innerText.length) {
        this.focusAdjacentBlock(block.id, 1);
      }
    });
  }

  handleEnterKey(el, block) {
    this.store.snapshot();
    const page = this.store.getActivePage();
    if (!page) return;

    const text = el.innerText.trim();
    if (text === '' && block.type !== 'text') {
      block.type = 'text';
      block.content = '';
      this.store.saveDebounced();
      this.renderActivePage();
      focusBlockEditable(block.id, 0);
      return;
    }

    const caret = getCaretOffset(el);
    let rightContent = '';
    if (caret < el.innerText.length) {
      const leftContent = el.innerText.substring(0, caret);
      rightContent = el.innerText.substring(caret);
      block.content = leftContent;
      el.innerHTML = leftContent;
    }

    const nextType = ['todo', 'bullet', 'number'].includes(block.type) ? block.type : 'text';
    const newBlock = {
      id: generateId('b'),
      type: nextType,
      content: rightContent,
      properties: {
        indentLevel: block.properties?.indentLevel || 0,
        checked: false
      }
    };

    const idx = page.blocks.findIndex((b) => b.id === block.id);
    page.blocks.splice(idx + 1, 0, newBlock);
    page.updatedAt = Date.now();
    this.store.saveDebounced();

    this.renderActivePage();
    focusBlockEditable(newBlock.id, 0);
  }

  handleBackspaceKey(el, block, event) {
    const text = el.innerText;
    const page = this.store.getActivePage();
    if (!page) return;

    if (text === '' && block.type !== 'text') {
      event.preventDefault();
      this.store.snapshot();
      block.type = 'text';
      block.content = '';
      this.store.saveDebounced();
      this.renderActivePage();
      focusBlockEditable(block.id, 0);
      return;
    }

    if (text === '') {
      const idx = page.blocks.findIndex((b) => b.id === block.id);
      if (idx > 0) {
        event.preventDefault();
        this.store.snapshot();
        const prevBlock = page.blocks[idx - 1];
        page.blocks.splice(idx, 1);
        page.updatedAt = Date.now();
        this.store.saveDebounced();
        this.renderActivePage();
        focusBlockEditable(prevBlock.id, null);
      }
    }
  }

  focusAdjacentBlock(currentId, direction) {
    const page = this.store.getActivePage();
    if (!page) return;
    const idx = page.blocks.findIndex((b) => b.id === currentId);
    const targetIdx = idx + direction;

    if (direction < 0 && targetIdx < 0) {
      document.getElementById('page-title-input').focus();
      return;
    }
    if (targetIdx >= 0 && targetIdx < page.blocks.length) {
      const target = page.blocks[targetIdx];
      const el = document.querySelector(`.block-row[data-id="${target.id}"] .block-editable`);
      if (el) setCaretPosition(el, direction < 0 ? null : 0);
    }
  }

  insertBlockAfter(blockId, type = 'text') {
    this.store.snapshot();
    const page = this.store.getActivePage();
    if (!page) return;
    const idx = page.blocks.findIndex((b) => b.id === blockId);
    const newBlock = {
      id: generateId('b'),
      type,
      content: '',
      properties: {}
    };
    page.blocks.splice(idx + 1, 0, newBlock);
    page.updatedAt = Date.now();
    this.store.saveDebounced();
    this.renderActivePage();
    focusBlockEditable(newBlock.id, 0);
  }

  reorderBlocks(sourceId, targetId, insertBefore) {
    this.store.snapshot();
    const page = this.store.getActivePage();
    if (!page) return;

    const sourceIdx = page.blocks.findIndex((b) => b.id === sourceId);
    if (sourceIdx < 0) return;
    const [sourceBlock] = page.blocks.splice(sourceIdx, 1);

    let targetIdx = page.blocks.findIndex((b) => b.id === targetId);
    if (targetIdx < 0) return;
    if (!insertBefore) targetIdx++;

    page.blocks.splice(targetIdx, 0, sourceBlock);
    page.updatedAt = Date.now();
    this.store.saveDebounced();
    this.renderActivePage();
  }

  updateWordStats() {
    const page = this.store.getActivePage();
    if (!page) return;

    let text = `${page.title || ''} `;
    page.blocks.forEach((b) => {
      text += `${b.content || ''} `;
    });
    const clean = text.replace(/<[^>]*>/g, ' ').trim();
    const words = clean.length > 0 ? clean.split(/\s+/).filter(Boolean).length : 0;
    const chars = clean.length;
    const blocksCount = page.blocks.length;

    document.getElementById('page-stats-summary').textContent = `${words} words`;
    document.getElementById('stat-words').textContent = `${words} words`;
    document.getElementById('stat-chars').textContent = `${chars} characters`;
    document.getElementById('stat-blocks').textContent = `${blocksCount} blocks`;
  }
}
