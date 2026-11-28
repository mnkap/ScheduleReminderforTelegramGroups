## Telegram Bot Automation (Google Apps Script)

Automates daily cleaning reminders and schedule broadcasts to each floor's Telegram group using the `Reminder` sheet.

### Functions

| Function | Description | Telegram Endpoint |
| :--- | :--- | :--- |
| `sendCleaningReminders()` | Reads `Floor Name` (Col `A`), `Group ID` (Col `B`), and `Cleaning Today` (Col `D`), then sends a daily reminder message to each group. | `/sendMessage` |
| `broadcastFileToGroup()` | Fetches a schedule file from Google Drive and sends it as a document attachment with a caption to every group listed in Column `B`. | `/sendDocument` |

Both functions ignore rows with blank `Group ID` cells and wrap requests in `try/catch` blocks so a single failed delivery does not interrupt the remaining groups.

### Configuration

Set these constants at the top of `Code.gs` before running:

- **`BOT_TOKEN`:** Telegram bot token from `@BotFather` (store in **Project Settings → Script Properties** instead of hardcoding in public repos).
- **`SPREADSHEET_ID`:** ID from the Google Sheet URL (`/d/<SPREADSHEET_ID>/edit`) used by `SpreadsheetApp` to read recipient group IDs.
- **`FILE_ID`:** ID from the Google Drive file URL (`/d/<FILE_ID>/view`) fetched via `DriveApp` for broadcasting. To send the spreadsheet itself as a PDF, reuse `SPREADSHEET_ID` with `file.getAs("application/pdf")`.
- **`SHEET_NAME`:** Target tab name containing the floor list (default: `"Reminder"`).

### Quick Setup

1. Open the spreadsheet and navigate to **Extensions → Apps Script**.
2. Paste the script, update the configuration constants, and approve permissions when prompted.
3. Open **Triggers → Add Trigger** and attach `sendCleaningReminders` to a daily **Time-driven** trigger for automated notifications. Run `broadcastFileToGroup` manually (or on a monthly trigger) whenever a new schedule file is ready.

## Floor Cleaning Rotation Tracker (Google Sheets)

An automated Google Sheets schedule that rotates daily room cleaning duties across Floors 2–12. Each floor's assigned room shifts forward by one each day of the month and loops cleanly through rooms `01`–`28` without manual updates.

## Sheet Structure

| Column | Header | Type | Description |
| :--- | :--- | :--- | :--- |
| **A** | `Floor Name` | Text | Floor label (`Floor 2` through `Floor 12`). |
| **B** | `Group ID` | Number | Chat or group identifier associated with each floor (e.g., `-1002374515897`). |
| **C** | `Start Room` | Number / Text | Starting anchor room for the floor (`201`–`901`, `1001`–`1201`). |
| **D** | `Cleaning Today` | Formula | Auto-calculated room assigned for today's date. |

## Rotation Formula (`D2:D12`)

```excel
=IF(C2=""; ""; LEFT(C2; LEN(C2)-2) & TEXT(MOD(VALUE(RIGHT(C2; 2)) + DAY(TODAY()) - 2; 28) + 1; "00"))
```

### How It Works

1. **Blank Check (`IF(C2=""; ""; ...)`):** Leaves the cell empty if `Start Room` is blank to prevent `#VALUE!` errors.
2. **Floor Prefix (`LEFT(C2; LEN(C2)-2)`):** Keeps all leading digits except the last two, allowing the same formula to handle both 3-digit rooms (`201` → `"2"`) and 4-digit rooms (`1001` → `"10"`).
3. **28-Room Rotation (`MOD(VALUE(RIGHT(C2; 2)) + DAY(TODAY()) - 2; 28) + 1`):** Extracts the last two digits as a number, shifts it forward by `DAY(TODAY()) - 1`, and wraps the result within `1`–`28`.
4. **Formatting (`TEXT(...; "00")`):** Pads single-digit room numbers with a leading zero (e.g., `1` → `"01"`) and joins them back to the floor prefix with `&`.

## Example Output

| `Floor Name` (`A`) | `Start Room` (`C`) | Day 1 (`DAY = 1`) | Day 19 (`DAY = 19`) | Day 28 (`DAY = 28`) | Day 29 (`DAY = 29`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Floor 2` | `201` | `201` | `219` | `228` | `201` |
| `Floor 10` | `1001` | `1001` | `1019` | `1028` | `1001` |
| `Floor 12` | `1201` | `1201` | `1219` | `1228` | `1201` |

## Notes

- **Room count:** Change `28` inside `MOD(...; 28)` if a floor has a different number of rooms.
- **Locale syntax:** The formula uses semicolons (`;`) for European/CIS Google Sheets locales. Replace `;` with `,` for US/UK spreadsheets.
- **Month transitions:** Because the offset uses `DAY(TODAY())`, every floor resets to its `Start Room` on the 1st of each month.