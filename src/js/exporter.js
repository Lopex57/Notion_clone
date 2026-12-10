import { downloadFile, showToast } from './utils.js';

const MARKDOWN_FORMATTERS = {
  h1: (content) => `# ${content}\n\n`,
  h2: (content) => `## ${content}\n\n`,
  h3: (content) => `### ${content}\n\n`,
  todo: (content, b) => `- [${b.properties?.checked ? 'x' : ' '}] ${content}\n`,
  bullet: (content) => `* ${content}\n`,
  number: (content) => `1. ${content}\n`,
  quote: (content) => `> ${content}\n\n`,
  callout: (content, b) => `> **${b.properties?.icon || '💡'}** ${content}\n\n`,
  code: (content, b) => `\`\`\`${b.properties?.language || ''}\n${content}\n\`\`\`\n\n`,
  divider: () => '---\n\n',
  image: (_content, b) => `![${b.properties?.caption || 'Image'}](${b.properties?.url || ''})\n\n`
};

/**
 * Exports a single page as a downloadable Markdown file.
 * @param {object|null} page
 */
export function exportPageToMarkdown(page) {
  if (!page) return;

  let md = `# ${page.icon || ''} ${page.title || 'Untitled'}\n\n`;
  page.blocks.forEach((block) => {
    const content = (block.content || '').replace(/<br>/g, '\n').replace(/<[^>]*>/g, '');
    const formatter = MARKDOWN_FORMATTERS[block.type];
    md += formatter ? formatter(content, block) : `${content}\n\n`;
  });

  const filename = `${(page.title || 'page').toLowerCase().replace(/\s+/g, '_')}.md`;
  downloadFile(md, filename, 'text/markdown');
  showToast('Exported as Markdown 📥');
}

/**
 * Exports the entire workspace data as a downloadable JSON backup.
 * @param {object} data
 */
export function exportWorkspaceJSON(data) {
  const json = JSON.stringify(data, null, 2);
  downloadFile(json, `notion_workspace_${Date.now()}.json`, 'application/json');
  showToast('Workspace exported as JSON 💾');
}
