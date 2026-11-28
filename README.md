# Student Daily Task Rotation Tracker (Google Sheets)

An automated Google Sheets tracker that assigns and rotates 28 tasks across 28 students every day without manual updates. Each student's task shifts forward by one each day of the month and loops cleanly from `Task 28` back to `Task 01`.

## Sheet Structure

| Column | Header | Type | Description |
| :--- | :--- | :--- | :--- |
| **A** | `№` | Number | Sequential index (`1`–`28`). |
| **B** | `Students` | Text | Full names of the 28 participating students. |
| **C** | `Task` | Text | Static base task ID (`Task 01`–`Task 28`) used as the starting anchor for each row. |
| **D** | `Dynamic Task` | Formula | Auto-calculated daily task assignment that shifts based on the current day of the month. |
| **E** | `Status` | Checkbox | Daily completion tracker for each student's assigned task. |
| **F** | `Current Date` | Date | Displays today's date (`F2`, e.g., via `=TODAY()`) for quick reference. |

## Rotation Formula (`D2:D29`)

```excel
=IF(C2=""; ""; LEFT(C2; LEN(C2)-2) & TEXT(MOD(VALUE(RIGHT(C2; 2)) + DAY(TODAY()) - 2; 28) + 1; "00"))
```

### How the Rotation Works
1. **Empty Check:** Leaves the cell blank if Column `C` is empty to prevent errors.
2. **Prefix Extraction:** Keeps the `"Task "` prefix using `LEFT(C2; LEN(C2)-2)`.
3. **Daily Shift & Wrap-Around:** Extracts the 2-digit task number, adds `DAY(TODAY())`, and applies `MOD(...; 28) + 1` so numbers stay within `01`–`28`.
4. **Formatting:** Pads single digits with a leading zero (`"00"`) and joins the prefix and number back together.

### Example Behavior (Day 9 of the Month)

| Base `Task` (`C`) | `Dynamic Task` (`D`) | Notes |
| :--- | :--- | :--- |
| `Task 01` | `Task 09` | Shifted forward by 8 days (`DAY - 1`) |
| `Task 20` | `Task 28` | Reaches the end of the 28-task cycle |
| `Task 21` | `Task 01` | Wraps back to the beginning of the cycle |
| `Task 28` | `Task 08` | Continues looping sequentially |

## Usage & Notes
* **Adding/Editing Tasks:** Keep all base IDs in Column `C` ending in a two-digit number (`01`–`28`). If the total number of students/tasks changes, update `28` inside `MOD(...; 28)` to match the new count.
* **Locale Syntax:** The formula uses semicolons (`;`) for European/CIS Google Sheets locales. Replace `;` with `,` if using a US/UK spreadsheet locale.
* **Checkboxes:** Column `E` checkboxes do not auto-clear overnight—reset them manually (or with Google Apps Script) at the start of each day.
* **Month Resets:** Because the shift relies on `DAY(TODAY())`, assignments reset to match Column `C` on the 1st of every month.