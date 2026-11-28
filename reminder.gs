const BOT_TOKEN = "YOUR_ACTUAL_TOKEN".trim(); // Ensure your Telegram bot token is inside the quotes
const SPREADSHEET_ID = "YOUR_SPREADSHEET_ID";
const FILE_ID = "YOUR_DRIVE_FILE_ID";
const SHEET_NAME = "Reminder";

function sendCleaningReminders() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  var data = sheet.getDataRange().getValues();

  // i = 1 skips the header row
  for (var i = 1; i < data.length; i++) {
    var floorName = data[i][0];
    var chatId = String(data[i][1]).trim();
    var roomNumber = data[i][3];

    // Only send the message if the Chat ID is NOT empty
    if (chatId !== "") {
      var message = "Hello " + floorName + "! 🧹 Reminder: Room " + roomNumber + " is your turn today.";
      var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendMessage?chat_id=" + chatId + "&text=" + encodeURIComponent(message);

      try {
        UrlFetchApp.fetch(url);
        Logger.log("Sent successfully to " + floorName);
      } catch (e) {
        Logger.log("Error sending to " + floorName + ": " + e.toString());
      }
    }
  }
}

function broadcastFileToGroup() {
  // 1. Get the file from Google Drive
  var file = DriveApp.getFileById(FILE_ID);
  var blob = file.getBlob();

  // 2. Connect to the spreadsheet
  var sheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  var reminderSheet = sheet.getSheetByName(SHEET_NAME);
  var data = reminderSheet.getDataRange().getValues();

  // The correct API endpoint for files
  var url = "https://api.telegram.org/bot" + BOT_TOKEN + "/sendDocument";

  // 3. Loop through the groups in the Reminder sheet
  for (var i = 1; i < data.length; i++) {
    var currentChatId = String(data[i][1]).trim(); // Chat IDs are in Column B

    if (currentChatId !== "") {
      var payload = {
        "chat_id": currentChatId,
        "document": blob,
        "caption": "Kitchen Cleaning Schedule for April" // OPTIONAL: Adds text below the file
      };

      var options = {
        "method": "post",
        "payload": payload // No JSON.stringify needed for files
      };

      // Send the file and catch any errors so the loop doesn't stop
      try {
        UrlFetchApp.fetch(url, options);
        Logger.log("File sent to " + currentChatId);
      } catch (error) {
        console.error("Failed to send to " + currentChatId + ". Error: " + error.message);
      }
    }
  }
}