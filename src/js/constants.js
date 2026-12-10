/**
 * Static configuration, sample workspace data, slash commands, palettes, and templates.
 */

export const STORAGE_KEY = 'notion_clone_data_v1';

export const SLASH_COMMANDS = [
  { type: 'text', title: 'Text', desc: 'Just start writing with plain text.', icon: 'T', group: 'Basic blocks' },
  { type: 'h1', title: 'Heading 1', desc: 'Big section heading.', icon: 'H1', group: 'Basic blocks' },
  { type: 'h2', title: 'Heading 2', desc: 'Medium section heading.', icon: 'H2', group: 'Basic blocks' },
  { type: 'h3', title: 'Heading 3', desc: 'Small section heading.', icon: 'H3', group: 'Basic blocks' },
  { type: 'todo', title: 'To-do list', desc: 'Track tasks with a to-do list.', icon: '☑️', group: 'Basic blocks' },
  { type: 'bullet', title: 'Bulleted list', desc: 'Create a simple bulleted list.', icon: '•', group: 'Basic blocks' },
  { type: 'number', title: 'Numbered list', desc: 'Create a list with numbering.', icon: '1.', group: 'Basic blocks' },
  { type: 'toggle', title: 'Toggle list', desc: 'Toggles can hide and show content.', icon: '▶', group: 'Basic blocks' },
  { type: 'quote', title: 'Quote', desc: 'Capture a quote or highlight phrase.', icon: '”', group: 'Basic blocks' },
  { type: 'callout', title: 'Callout', desc: 'Make writing stand out with an icon box.', icon: '💡', group: 'Advanced' },
  { type: 'code', title: 'Code block', desc: 'Capture code snippet with syntax styling.', icon: '</>', group: 'Advanced' },
  { type: 'divider', title: 'Divider', desc: 'Visually divide blocks with a line.', icon: '—', group: 'Basic blocks' },
  { type: 'image', title: 'Image', desc: 'Upload or embed with a link.', icon: '🖼️', group: 'Media' }
];

export const BLOCK_PLACEHOLDERS = {
  h1: 'Heading 1',
  h2: 'Heading 2',
  h3: 'Heading 3',
  quote: 'Empty quote',
  text: "Type '/' for commands"
};

export const DEFAULT_BLOCK_PROPERTIES = {
  todo: () => ({ checked: false }),
  callout: () => ({ icon: '💡' }),
  code: () => ({ language: 'javascript' })
};

export const CODE_LANGUAGES = [
  'javascript',
  'python',
  'html',
  'css',
  'json',
  'typescript',
  'sql',
  'markdown'
];

export const INLINE_COLORS = [
  { name: 'Default', text: 'inherit', bg: 'transparent' },
  { name: 'Gray', text: '#787774', bg: '#f1f1ef' },
  { name: 'Brown', text: '#976d57', bg: '#f4eeee' },
  { name: 'Orange', text: '#cc7722', bg: '#faebd7' },
  { name: 'Yellow', text: '#c2930f', bg: '#fbf3db' },
  { name: 'Green', text: '#448361', bg: '#edf3ec' },
  { name: 'Blue', text: '#2383e2', bg: '#e7f3f8' },
  { name: 'Purple', text: '#9065b0', bg: '#f4f0f7' },
  { name: 'Pink', text: '#c14c8a', bg: '#f9f0f5' },
  { name: 'Red', text: '#d44c47', bg: '#fdebec' }
];

export const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰',
  '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏',
  '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠',
  '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥',
  '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐',
  '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕',
  '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅',
  '🚀', '⭐', '✨', '💡', '🔥', '🎯', '🎉', '🏆', '📚', '📝', '🎨', '🛠️', '💻', '⚡', '🧩', '🛡️'
];

export const COVER_PRESETS = [
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507842229458-577749e472f8?w=1200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop&q=80'
];

export const PAGE_TEMPLATES = {
  todo: [
    { type: 'h1', content: 'Action Items' },
    { type: 'todo', content: 'Define quarterly milestones', properties: { checked: false } },
    { type: 'todo', content: 'Sync with product stakeholders', properties: { checked: false } },
    { type: 'todo', content: 'Review pull requests and deploy', properties: { checked: false } }
  ],
  notes: [
    { type: 'h1', content: 'Weekly Sync Notes' },
    { type: 'callout', content: 'Attendees: Product, Engineering, Design', properties: { icon: '👥' } },
    { type: 'h2', content: 'Discussion Points' },
    { type: 'bullet', content: 'Timeline estimation for Q3 deliverables' },
    { type: 'bullet', content: 'Design token alignment between web and mobile' },
    { type: 'h2', content: 'Next Steps' },
    { type: 'todo', content: 'Draft architecture RFC document', properties: { checked: false } }
  ],
  code: [
    { type: 'h1', content: 'API Architecture Specification' },
    { type: 'quote', content: 'REST & GraphQL unified gateway spec.' },
    {
      type: 'code',
      content: '{\n  "version": "2.0.0",\n  "status": "ready",\n  "endpoints": ["/api/v1/blocks", "/api/v1/pages"]\n}',
      properties: { language: 'json' }
    },
    { type: 'text', content: '' }
  ],
  empty: [{ type: 'text', content: '', properties: {} }]
};

export const SAMPLE_WORKSPACE = {
  activePageId: 'welcome_page',
  sidebarWidth: 260,
  sidebarCollapsed: false,
  theme: 'light',
  pages: {
    welcome_page: {
      id: 'welcome_page',
      title: 'Welcome to Notion Clone',
      icon: '👋',
      cover: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80',
      parentId: null,
      isFavorite: true,
      isTrash: false,
      expanded: true,
      createdAt: Date.now() - 3600000 * 24,
      updatedAt: Date.now() - 60000,
      blocks: [
        {
          id: 'b_1',
          type: 'callout',
          content: "Welcome to your Notion Clone POC! Everything works cleanly with zero external frameworks. Edit, create, drag, and format to your heart's content.",
          properties: { icon: '💡' }
        },
        { id: 'b_2', type: 'h1', content: 'Explore the Core Features' },
        { id: 'b_3', type: 'todo', content: 'Type / anywhere to open the slash commands menu', properties: { checked: true } },
        { id: 'b_4', type: 'todo', content: 'Select text to display the inline formatting toolbar', properties: { checked: true } },
        { id: 'b_5', type: 'todo', content: 'Drag blocks using the ⠿ handle on the left', properties: { checked: false } },
        { id: 'b_6', type: 'todo', content: 'Try nested pages in the sidebar and expand them with arrows', properties: { checked: false } },
        { id: 'b_7', type: 'todo', content: 'Switch to Dark Mode using the sun/moon icon at the top right', properties: { checked: false } },
        { id: 'b_8', type: 'divider', content: '' },
        { id: 'b_9', type: 'h2', content: 'Rich Block Showcase' },
        { id: 'b_10', type: 'quote', content: '“The best way to predict the future is to invent it.” — Alan Kay' },
        {
          id: 'b_11',
          type: 'toggle',
          content: 'Click the chevron to toggle hidden details',
          properties: {
            open: false,
            subContent: 'Toggles are great for hiding clutter and organizing dense documents into clean outlines!'
          }
        },
        { id: 'b_12', type: 'bullet', content: 'Unordered list item with clean Notion bullet typography' },
        { id: 'b_13', type: 'number', content: 'Sequential numbered lists for procedural workflows' },
        {
          id: 'b_14',
          type: 'code',
          content: '// Pure Vanilla JavaScript!\nconst notion = {\n  blocks: 13,\n  offline: true,\n  fast: true\n};\nconsole.log("Welcome!", notion);',
          properties: { language: 'javascript' }
        },
        {
          id: 'b_15',
          type: 'image',
          content: '',
          properties: {
            url: 'https://images.unsplash.com/photo-1507842229458-577749e472f8?w=1200&auto=format&fit=crop&q=80',
            caption: 'Quiet Library Study Sanctuary'
          }
        },
        { id: 'b_16', type: 'text', content: 'Press Enter to create a new block below, or start typing here...' }
      ]
    },
    roadmap_page: {
      id: 'roadmap_page',
      title: 'Product Roadmap 2026',
      icon: '🎯',
      cover: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1600&auto=format&fit=crop&q=80',
      parentId: null,
      isFavorite: true,
      isTrash: false,
      expanded: true,
      createdAt: Date.now() - 3600000 * 48,
      updatedAt: Date.now() - 3600000 * 2,
      blocks: [
        { id: 'rm_1', type: 'callout', content: 'Q3 & Q4 Strategic Planning and Mission Milestones', properties: { icon: '🚀' } },
        { id: 'rm_2', type: 'h1', content: 'Quarterly Objectives' },
        { id: 'rm_3', type: 'h2', content: 'Q3: Performance & Core Stability' },
        { id: 'rm_4', type: 'todo', content: 'Implement virtualized block renderer for 10k+ blocks', properties: { checked: true } },
        { id: 'rm_5', type: 'todo', content: 'Enhance offline persistence with IndexedDB sync', properties: { checked: true } },
        { id: 'rm_6', type: 'todo', content: 'Add collaborative cursor presence', properties: { checked: false } },
        { id: 'rm_7', type: 'h2', content: 'Q4: Developer Experience' },
        { id: 'rm_8', type: 'bullet', content: 'API endpoints for third-party webhooks' },
        { id: 'rm_9', type: 'bullet', content: 'Custom plugin and widget marketplace' }
      ]
    },
    sprint_backlog: {
      id: 'sprint_backlog',
      title: 'Sprint 42 Backlog',
      icon: '⚡',
      cover: null,
      parentId: 'roadmap_page',
      isFavorite: false,
      isTrash: false,
      expanded: false,
      createdAt: Date.now() - 3600000 * 12,
      updatedAt: Date.now() - 3600000 * 1,
      blocks: [
        { id: 'sb_1', type: 'h1', content: 'Active Sprint Tasks' },
        { id: 'sb_2', type: 'todo', content: 'Fix inline toolbar positioning on mobile touch devices', properties: { checked: true } },
        { id: 'sb_3', type: 'todo', content: 'Verify undo stack on block deletion', properties: { checked: false } },
        { id: 'sb_4', type: 'todo', content: 'Polish dark mode contrast tokens', properties: { checked: true } }
      ]
    },
    engineering_guide: {
      id: 'engineering_guide',
      title: 'Engineering Guidelines',
      icon: '📐',
      cover: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
      parentId: null,
      isFavorite: false,
      isTrash: false,
      expanded: true,
      createdAt: Date.now() - 3600000 * 72,
      updatedAt: Date.now() - 3600000 * 5,
      blocks: [
        { id: 'eg_1', type: 'callout', content: 'Clean Code, Strict Typing, and Minimal Dependencies', properties: { icon: '🛡️' } },
        { id: 'eg_2', type: 'h1', content: 'Code Standards' },
        { id: 'eg_3', type: 'quote', content: '“Any fool can write code that a computer can understand. Good programmers write code that humans can understand.”' },
        { id: 'eg_4', type: 'h2', content: 'Architecture Principles' },
        { id: 'eg_5', type: 'bullet', content: 'Maintain single source of truth in the Store' },
        { id: 'eg_6', type: 'bullet', content: 'Debounce all persistence writes by 500ms' },
        { id: 'eg_7', type: 'bullet', content: 'Keep DOM mutations predictable and reversible' }
      ]
    },
    reading_list: {
      id: 'reading_list',
      title: 'Personal Reading List',
      icon: '📚',
      cover: null,
      parentId: null,
      isFavorite: false,
      isTrash: false,
      expanded: false,
      createdAt: Date.now() - 3600000 * 96,
      updatedAt: Date.now() - 3600000 * 10,
      blocks: [
        { id: 'rl_1', type: 'h1', content: '2026 Books to Read' },
        { id: 'rl_2', type: 'todo', content: 'Designing Data-Intensive Applications — Martin Kleppmann', properties: { checked: true } },
        { id: 'rl_3', type: 'todo', content: 'Structure and Interpretation of Computer Programs (SICP)', properties: { checked: false } },
        { id: 'rl_4', type: 'todo', content: 'The Design of Everyday Things — Don Norman', properties: { checked: true } },
        { id: 'rl_5', type: 'todo', content: 'Clean Architecture — Robert C. Martin', properties: { checked: false } }
      ]
    }
  }
};
