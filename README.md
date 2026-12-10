# Notion Clone

Um clone funcional do Notion construído com HTML, CSS e JavaScript puro (ES Modules), sem frameworks externos e com persistência local via `localStorage`.

## Funcionalidades

- **Editor baseado em blocos**: Texto, Títulos (`H1`, `H2`, `H3`), To-do list, Listas com marcadores/numeradas, Toggles, Citações, Callouts, Blocos de código, Divisores e Imagens.
- **Paleta de comandos (`/`)**: Digite `/` em qualquer bloco para converter ou inserir blocos rapidamente.
- **Barra de formatação inline**: Negrito, itálico, sublinhado, riscado, código inline, links e paleta de cores/fundo ao selecionar texto.
- **Drag & Drop e Indentação**: Reordene blocos pela alça `⠿` e use `Tab` / `Shift+Tab` para indentar.
- **Páginas aninhadas e Favoritos**: Árvore hierárquica na sidebar redimensionável/retrátil com breadcrumbs.
- **Personalização de páginas**: Seletor de ícones (emojis), imagens de capa e templates iniciais para páginas vazias.
- **Tema Claro e Escuro**: Alternância instantânea com persistência de preferência.
- **Undo / Redo e Lixeira**: Pilha de desfazer/refazer (`Ctrl+Z` / `Ctrl+Shift+Z`) e restauração/exclusão permanente na lixeira.
- **Busca rápida (`Ctrl+P` / `Ctrl+K`)**: Pesquisa em títulos e conteúdos dos blocos.
- **Exportação**: Exporte a página atual para Markdown (`.md`) ou todo o workspace em JSON (`.json`).

## Estrutura do Projeto

```text
Notion-clone/
├── index.html
├── README.md
└── src/
    ├── styles/
    │   ├── variables.css    # Design tokens, temas claro/escuro e reset
    │   ├── layout.css       # Sidebar, top bar, viewport e barra de status
    │   ├── blocks.css       # Estilos dos blocos do editor e templates
    │   └── overlays.css     # Menus flutuantes, modais, pickers e toasts
    └── js/
        ├── main.js          # Ponto de entrada (NotionApp)
        ├── constants.js     # Dados iniciais, comandos, paletas e templates
        ├── store.js         # Estado, localStorage e pilha de Undo/Redo
        ├── editor.js        # Renderização e eventos dos blocos
        ├── sidebar.js       # Árvore de páginas, favoritos e redimensionamento
        ├── menus.js         # Menu `/`, toolbar inline, pickers e menu de bloco
        ├── modals.js        # Busca rápida, lixeira, tema e ações da barra superior
        ├── shortcuts.js     # Atalhos de teclado globais
        ├── exporter.js      # Exportação Markdown e JSON
        └── utils.js         # Helpers de DOM, caret, toasts e downloads
```

## Como executar localmente

Como o projeto utiliza **ES Modules** (`<script type="module">`), sirva a pasta por HTTP local:

```bash
# Com Node.js
npx serve .

# Ou com Python
python -m http.server 8080
```

Depois acesse `http://localhost:8080` (ou a porta exibida no terminal).

## Atalhos de teclado

| Atalho | Ação |
| --- | --- |
| `Ctrl + \` | Abrir/fechar sidebar |
| `Ctrl + P` / `Ctrl + K` | Busca rápida |
| `Ctrl + N` | Nova página |
| `Ctrl + Shift + N` | Nova sub-página |
| `Ctrl + /` | Abrir menu de comandos `/` |
| `Ctrl + Z` / `Ctrl + Shift + Z` | Desfazer / Refazer |
| `Ctrl + Shift + 1..6` | Converter bloco (`H1`, `H2`, `H3`, `To-do`, `Bullet`, `Number`) |
| `Tab` / `Shift + Tab` | Aumentar/diminuir indentação do bloco |
