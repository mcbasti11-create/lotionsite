
# Lotion - Upgrade Phases 1, 2 & 3

This document outlines the new features and improvements added to the Lotion application.

---

## 🚀 Phase 3 Features

### 1. Task Management Overhaul

The task panel has been completely redesigned to be a powerful productivity hub.

*   **Kanban Board View:** Visualize your workflow with a new board view. Drag and drop tasks between "To Do", "In Progress", and "Done" columns.
*   **List View:** A classic, clean list view is still available for a simpler overview.
*   **View Toggler:** Easily switch between List and Board view using the icons in the task panel header.

### 2. Pomodoro / Focus Timer

A Pomodoro timer is now integrated directly into the task panel to help you focus.

*   **Start/Pause:** Begin a 25-minute focus session.
*   **Reset:** Reset the timer back to its default state.
*   **Audio Notification:** An alert will sound when your focus session is complete.

### 3. Daily Focus Dashboard Widget

The home dashboard now features a "Daily Focus" widget.

*   **Functionality:** It automatically displays all tasks that are due today, helping you prioritize your work as soon as you open the app.

---

## 🚀 Phase 2 Features

### 1. Floating AI Toolbar

When you select text in the editor, a floating toolbar will appear, giving you instant access to AI-powered writing tools.

*   **Improve:** Fixes spelling and grammar, and improves clarity.
*   **Shorten:** Condenses the selected text to its core points.
*   **Expand:** Elaborates on the selected text, adding more detail.

### 2. Markdown Table Support

You can now create and view tables using standard Markdown syntax.

*   **Syntax:**
    ```markdown
    | Header 1      | Header 2      |
    |---------------|---------------|
    | Cell 1        | Cell 2        |
    | Another row   | More data     |
    ```

### 3. Page Templates

Save any page as a template to reuse its structure and content later.

*   **Save as Template:** In the page editor, click the "Save as Template" button in the top bar.
*   **Use a Template:** When adding a new page, a modal will appear allowing you to select from your saved templates or start with a blank page.

---

## 🚀 Phase 1 Features

### 1. Enhanced Editor with Live Preview

The editor has been upgraded to a split-pane view. You can now write Markdown on the left and see a beautifully rendered live preview on the right, eliminating any guesswork.

### 2. Quick Switcher (Command Palette)

Instantly navigate to any page from anywhere in the app.

*   **Shortcut:** Press `Cmd + K` (on macOS) or `Ctrl + K` (on Windows/Linux).
*   **Functionality:**
    *   Start typing to search for a page by its title.
    *   Use the `↑` and `↓` arrow keys to navigate the results.
    *   Press `Enter` to jump to the selected page.
    *   Press `Esc` to close the switcher.

### 3. Code Blocks with Syntax Highlighting

You can now add code blocks for various programming languages, and they will be automatically highlighted for better readability.

*   **Syntax:**
    ````markdown
    ```javascript
    function helloWorld() {
      console.log("Hello, world!");
    }
    ```
    ````

### 4. Diagrams as Code (Mermaid.js)

Create and embed complex diagrams like flowcharts, sequence diagrams, and pie charts directly within your notes using simple text-based syntax.

*   **Syntax:**
    ````markdown
    ```mermaid
    graph TD;
        A[Start] --> B{Is it?};
        B -->|Yes| C[OK];
        C --> D[End];
        B -->|No| E[Don't];
        E --> D;
    ```
    ````

### 5. YouTube Video Embeds

Embed YouTube videos directly into your pages for a richer media experience.

*   **Syntax:** `!youtube[YOUTUBE_VIDEO_URL]`
*   **Example:** `!youtube[https://www.youtube.com/watch?v=dQw4w9WgXcQ]`

### 6. Internal Page Linking (Wikilinks)

Create a connected web of knowledge by easily linking between your pages.

*   **Syntax:** `[[Page Title]]`
*   **Functionality:** Links to existing pages and highlights broken links.

## 🛠️ Required Libraries (CDN)

The following libraries are now loaded via CDN in `index.html`:

*   **highlight.js:** For code syntax highlighting.
*   **Mermaid.js:** For rendering diagrams from code.

No further setup is required from the user.
