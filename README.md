Daily Floor Cleaning Rotation (Google Sheets)
An automated Google Sheets tracker that calculates which room is responsible for cleaning each day across Floors 2–12. Each floor rotates automatically through rooms `01`–`28` based on the current day of the month, without manual updates.
Sheet Structure
Column	Header	Type	Description
A	`Floor Name`	Text	Floor label (`Floor 2` through `Floor 12`).
B	`Group ID`	Text / ID	Optional identifier for the floor's chat group or notification channel.
C	`Start Room`	Number	Base starting room number for each floor (e.g., `204`, `304`, …, `1204`).
D	`Cleaning Today`	Formula	Auto-calculated room number assigned for today (e.g., `203`, `303`, …, `1203`).
Sample Table (Day 28 of the Month)
Floor Name	Group ID	Start Room	Cleaning Today
Floor 2		204	203
Floor 3		304	303
Floor 4		404	403
Floor 5		504	503
Floor 6		604	603
Floor 7		704	703
Floor 8		804	803
Floor 9		904	903
Floor 10		1004	1003
Floor 11		1104	1103
Floor 12		1204	1203
Rotation Formula (`D2:D12`)
Enter the following formula in `D2` and drag it down through `D12`:
```excel
=IF(C2=""; ""; LEFT(C2; LEN(C2)-2) & TEXT(MOD(VALUE(RIGHT(C2; 2)) + DAY(TODAY()) - 2; 28) + 1; "00"))
```
How It Works
Blank Handling (`IF`): Returns an empty string (`""`) if `Start Room` (`C2`) is blank, preventing `#VALUE!` errors on unused rows.
Floor Prefix (`LEFT` & `LEN`): Extracts everything except the last two digits. This automatically handles both 3-digit rooms (`204` → `"2"`) and 4-digit rooms (`1004` → `"10"`).
28-Room Daily Cycle (`RIGHT`, `VALUE`, `DAY(TODAY())`, `MOD`): Extracts the last two digits of `Start Room`, shifts the number forward by the current day of the month, and wraps it around a `01`–`28` cycle using `MOD(...; 28) + 1`.
Formatting (`TEXT` & `&`): Pads single-digit room numbers with a leading zero (`"00"`) and joins them back to the floor prefix (e.g., `"2"` + `"03"` → `"203"`).
Rotation Examples (`Start Room` = `204` and `1004`)
Day of Month (`DAY(TODAY())`)	Floor 2 (`204`)	Floor 10 (`1004`)	Notes
1	`204`	`1004`	Matches `Start Room`
10	`213`	`1013`	Shifted forward by 9 days
25	`228`	`1028`	Reaches room `28`
26	`201`	`1001`	Wraps back to room `01`
28	`203`	`1003`	Continues sequentially (as shown in sheet)
Setup & Notes
Room Count per Floor: The formula assumes 28 rooms per floor (`01`–`28`). If a floor has a different number of rooms, change `28` inside `MOD(...; 28)` to match.
Locale Syntax: Semicolons (`;`) are used for European/CIS Google Sheets locales. Replace `;` with commas (`,`) if your spreadsheet uses a US/UK locale.
Output Format: Because the formula concatenates text with `&`, values in `Cleaning Today` are formatted as text strings (left-aligned by default).
Month Transitions: Because the shift is calculated from `DAY(TODAY())`, the schedule resets to `Start Room` on the 1st of each month.