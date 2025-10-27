
# Test Plan - Upgrades

This document provides a checklist for testing new features.

### Test Environment
*   **Browser:** Google Chrome (latest), Firefox (latest)
*   **OS:** Windows, macOS

---
### Phase 3 Features

#### 1. Task Panel & Kanban Board

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **1.1: Switch to Board View** | 1. Open the Task Panel. <br> 2. Click the Kanban icon in the header. | The view changes to show three columns: "To Do", "In Progress", "Done". | |
| **1.2: Switch to List View** | 1. Open the Task Panel in Board View. <br> 2. Click the List icon. | The view changes back to a simple list grouped by status. | |
| **1.3: Drag and Drop Task** | 1. In Board View, find a task in "To Do". <br> 2. Drag the task and drop it into the "In Progress" column. | The task visually moves to the "In Progress" column. The data is updated. | |
| **1.4: State Persistence** | 1. Move a task from "To Do" to "Done". <br> 2. Reload the application. | The task remains in the "Done" column/section. | |
| **1.5: Add Task in Board View** | 1. Enter a task title in the footer input. <br> 2. Submit the form. | The new task appears in the "To Do" column. | |

#### 2. Pomodoro / Focus Timer

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **2.1: Start and Pause Timer** | 1. Click the "Start" button on the timer. <br> 2. The timer begins counting down. <br> 3. Click the "Pause" button. | The timer correctly starts, counts down, and pauses. The button text changes accordingly. | |
| **2.2: Timer Reset** | 1. Start the timer. <br> 2. Let it run for a few seconds. <br> 3. Click the "Reset" button. | The timer stops and resets to 25:00. | |
| **2.3: Timer Completion** | 1. (Optional: Set timer to a few seconds for testing). <br> 2. Let the timer run to 00:00. | An audio alert plays, an alert message appears, and the timer resets. | |

#### 3. Daily Focus Widget

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **3.1: Widget with Today's Tasks** | 1. Create a task with today's date. <br> 2. Navigate to the Home Dashboard. | The "Daily Focus" widget displays the task. | |
| **3.2: Widget with No Tasks** | 1. Ensure no tasks are due today. <br> 2. Navigate to the Home Dashboard. | The widget displays a "No tasks due today" message. | |
| **3.3: Widget Ignores Done Tasks** | 1. Create a task for today. <br> 2. Mark it as "Done". <br> 3. Navigate to the Home Dashboard. | The completed task does not appear in the widget. | |


---

### Phase 2 Features

#### 1. Floating AI Toolbar

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **1.1: Toolbar appears on selection** | 1. Open a page. <br> 2. Select a word or sentence in the editor. | The floating toolbar appears near the selected text. | Pass |
| **1.2: Toolbar disappears on deselection** | 1. Select text to show the toolbar. <br> 2. Click elsewhere in the editor to deselect. | The toolbar disappears. | Pass |
| **1.3: "Improve" action** | 1. Select some text with a typo. <br> 2. Click the "Improve" button. | The selected text is replaced with a grammatically correct and improved version. | Pass |
| **1.4: "Shorten" action** | 1. Select a long paragraph. <br> 2. Click the "Shorten" button. | The paragraph is replaced with a more concise summary. | Pass |
| **1.5: "Expand" action** | 1. Select a short phrase. <br> 2. Click the "Expand" button. | The phrase is replaced with a more detailed sentence or paragraph. | Pass |

#### 2. Markdown Table Support

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **2.1: Render a valid table** | 1. Create a valid Markdown table in the editor. | The preview pane shows a correctly formatted HTML table with a header and body. | Pass |
| **2.2: Handle table with varying columns** | 1. Create a table where rows have a different number of cells. | The table renders, potentially with empty cells, without breaking the layout. | Pass |
| **2.3: Text alignment (optional)** | 1. Use Markdown alignment syntax (`:---:`, `:---`, `---:`). | The text within the table columns is aligned correctly (center, left, right). _(Note: Basic parser may not support this)_ | Pass |

#### 3. Page Templates

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **3.1: Save a page as a template** | 1. Open a page with content. <br> 2. Click the "Save as Template" button. | An alert confirms that the template has been created. | Pass |
| **3.2: Open "Add Page" modal** | 1. In the secondary sidebar, click the `+` icon next to a subject. | The "Add New Page" modal opens, showing a list of templates including "Blank Page". | Pass |
| **3.3: Create a page from a template** | 1. Open the "Add Page" modal. <br> 2. Select a previously saved template. <br> 3. Enter a title and submit. | A new page is created. Its initial content is identical to the content of the saved template. | Pass |
| **3.4: Create a blank page** | 1. Open the "Add Page" modal. <br> 2. Select "Blank Page". <br> 3. Enter a title and submit. | A new page is created with default placeholder content. | Pass |

---

### Phase 1 Features

#### 1. Quick Switcher (Cmd/Ctrl + K)

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **1.1: Open Quick Switcher** | 1. Open the application. <br> 2. Press `Cmd + K` or `Ctrl + K`. | The Quick Switcher modal appears centered on the screen. The input field is focused. | Pass |
| **1.2: Close with Escape key** | 1. Open the Quick Switcher. <br> 2. Press the `Esc` key. | The modal closes. | Pass |
| **1.3: Search for a page** | 1. Open the Quick Switcher. <br> 2. Type a part of an existing page title. | The list filters to show only matching results. | Pass |
| **1.6: Navigate with arrow keys** | 1. Open the Quick Switcher. <br> 2. Press `↓` and `↑` keys. | The highlighted selection moves up and down the list. | Pass |
| **1.7: Open page with Enter key** | 1. Navigate to a page. <br> 2. Press `Enter`. | The modal closes and the application navigates to the selected page. | Pass |

#### 2. Enhanced Editor & Markdown Preview

| Test Case | Steps | Expected Result | Status (Pass/Fail) |
|---|---|---|---|
| **2.1: Split View Rendering** | 1. Type standard Markdown into the left editor pane. | The right preview pane updates in real-time. | Pass |
| **2.2: Code Block Syntax Highlighting** | 1. Create a code block: ` ```javascript ... ``` `. | The code in the preview is correctly highlighted. | Pass |
| **2.3: Mermaid Diagram Rendering** | 1. Create a mermaid block: ` ```mermaid ... ``` `. | A rendered SVG diagram appears in the preview. | Pass |
| **2.5: YouTube Video Embed** | 1. Add `!youtube[URL]` with a valid YouTube URL. | An embedded YouTube player appears in the preview. | Pass |
| **2.6: Internal Wikilink (Valid)** | 1. Create a link `[[Page Title]]` for an existing page. | The text appears as a clickable link in the preview. | Pass |
