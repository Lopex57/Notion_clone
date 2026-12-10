/**
 * Shared UI, DOM, caret, and file utilities.
 */

/**
 * Generates a unique identifier with an optional prefix.
 * @param {string} prefix
 * @returns {string}
 */
export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
}

/**
 * Displays a temporary toast message at the bottom of the screen.
 * @param {string} message
 */
export function showToast(message) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = 'toast';
  const textSpan = document.createElement('span');
  textSpan.textContent = message;
  toast.appendChild(textSpan);
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 2400);
}

/**
 * Updates the top-bar save indicator dot and status label.
 * @param {boolean} isSaving
 */
export function showSaveIndicator(isSaving) {
  const dot = document.getElementById('save-dot');
  const text = document.getElementById('save-status-text');
  dot.classList.toggle('saving', isSaving);
  text.textContent = isSaving ? 'Saving...' : 'Saved';
}

/**
 * Formats a timestamp into a relative human-readable string.
 * @param {number} timestamp
 * @returns {string}
 */
export function formatTimeAgo(timestamp) {
  const diff = Math.floor((Date.now() - timestamp) / 1000);
  if (diff < 5) return 'just now';
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return new Date(timestamp).toLocaleDateString();
}

/**
 * Returns the character caret offset inside a contenteditable element.
 * @param {HTMLElement} element
 * @returns {number}
 */
export function getCaretOffset(element) {
  let caretOffset = 0;
  const doc = element.ownerDocument || document;
  const win = doc.defaultView || window;
  const sel = win.getSelection();
  if (sel && sel.rangeCount > 0) {
    const range = sel.getRangeAt(0);
    const preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(element);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    caretOffset = preCaretRange.toString().length;
  }
  return caretOffset;
}

/**
 * Focuses an editable element and places the caret at the given offset (or end if null).
 * @param {HTMLElement} el
 * @param {number|null} offset
 */
export function setCaretPosition(el, offset = null) {
  el.focus();
  const range = document.createRange();
  const sel = window.getSelection();
  if (offset === null || offset >= el.innerText.length) {
    range.selectNodeContents(el);
    range.collapse(false);
  } else {
    let currentOffset = 0;
    const traverse = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (currentOffset + node.length >= offset) {
          range.setStart(node, offset - currentOffset);
          range.collapse(true);
          return true;
        }
        currentOffset += node.length;
      } else {
        for (const child of node.childNodes) {
          if (traverse(child)) return true;
        }
      }
      return false;
    };
    if (!traverse(el)) {
      range.selectNodeContents(el);
      range.collapse(false);
    }
  }
  sel.removeAllRanges();
  sel.addRange(range);
}

/**
 * Defers focus to a block's editable element after a DOM re-render.
 * @param {string} blockId
 * @param {number|null} offset
 */
export function focusBlockEditable(blockId, offset = 0) {
  setTimeout(() => {
    const el = document.querySelector(`.block-row[data-id="${blockId}"] .block-editable`);
    if (el) setCaretPosition(el, offset);
  }, 20);
}

/**
 * Triggers a browser file download from string content.
 * @param {string} content
 * @param {string} filename
 * @param {string} mimeType
 */
export function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Positions a floating menu element within viewport bounds.
 * @param {HTMLElement} menuEl
 * @param {number} x
 * @param {number} y
 * @param {number} widthMargin
 * @param {number} heightMargin
 * @param {string} displayMode
 */
export function showFloatingMenuAt(menuEl, x, y, widthMargin, heightMargin, displayMode = 'flex') {
  menuEl.style.display = displayMode;
  menuEl.style.left = `${Math.min(x, window.innerWidth - widthMargin)}px`;
  menuEl.style.top = `${Math.min(y, window.innerHeight - heightMargin)}px`;
}

/**
 * Registers a one-time outside click listener to hide a floating menu.
 * @param {HTMLElement} menuEl
 * @param {boolean} ignoreInsideClicks
 */
export function bindOutsideDismiss(menuEl, ignoreInsideClicks = false) {
  const eventName = ignoreInsideClicks ? 'mousedown' : 'click';
  const closeHandler = (e) => {
    if (ignoreInsideClicks && menuEl.contains(e.target)) return;
    menuEl.style.display = 'none';
    document.removeEventListener(eventName, closeHandler);
  };
  setTimeout(() => document.addEventListener(eventName, closeHandler), 10);
}
