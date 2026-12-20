# 78 · Markdown Notes
**Skills:** string parsing, regular expressions, security (escaping), localStorage, text-area APIs, responsive CSS grid.
**Level:** Productivity apps · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A notes app where you write in **Markdown** (a simple text format) and see the formatted result live next to it. Think Notion or Obsidian, in about 200 lines of code.

## How it is helpful
- **Fast writing:** headings, lists, code and links are typed with plain keys, with no mouse needed.
- **Real-world skill:** Markdown is used in GitHub READMEs, documentation, blogs, Discord and Slack. Learning it pays off everywhere.
- **Organised:** tags, search, and pinned notes keep everything findable.
- **Portable:** export any note as a `.md` file or copy the Markdown to use anywhere.
- **Private and instant:** no sign-up, no server. Notes stay in your browser.
- **Great learning project:** you build a real parser, which teaches regex and text processing.

## How it works
1. **Markdown engine (`md()`):**
   - The text is split into lines and read top to bottom.
   - Each line is checked against a pattern: code fence, heading, divider, quote, list, or paragraph. Matching lines are grouped into blocks (for example, consecutive list lines become one `<ul>`).
   - `inline()` then handles bold, italic, strike, inline code and links inside each block.
2. **Safety:** `esc()` turns `< > & "` into harmless text *before* formatting, so a note containing `<script>` is shown as text and never runs. Links are only allowed for `http(s)` and `mailto`.
3. **State:** all notes live in one array `[{id, title, body, tags, pin, updated}]`.
4. **Live preview:** every keystroke calls `onEdit()`, which updates the note and re-renders the preview.
5. **Autosave:** saving is debounced (300 ms after you stop typing) so `localStorage` is not written on every key.
6. **Sidebar:** notes are filtered by search text and tag, then sorted pinned-first, then newest-first.
7. **Toolbar:** `setRangeText()` wraps the selected text (`**bold**`) or adds a line prefix (`- `). Shortcuts: Ctrl+B, Ctrl+I, Ctrl+K.
8. **Delete with Undo:** the removed note and its position are kept so Undo restores it.
9. **Mobile:** below 900px the three panes become tabs (Notes / Edit / Preview).

## Build it in 5 steps
1. **Layout:** a 3-column CSS grid (sidebar, editor, preview), then the mobile tabs.
2. **Markdown engine:** `esc()`, `inline()`, then `md()` block by block. Test it with small inputs.
3. **Notes CRUD:** the notes array, `select()`, `newNote()`, `del()` with Undo.
4. **Editor features:** debounced autosave, toolbar buttons, shortcuts, word count.
5. **Organise and share:** tags and filters, search, pin, export `.md`, copy.

## Challenges
- Add tables and images to the parser
- A word-wrap / focus mode (hide sidebar and preview)
- Import `.md` files by drag and drop
- Sync scroll between editor and preview
