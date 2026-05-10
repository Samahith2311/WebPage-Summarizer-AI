export {};

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "summarize-selection",
    title: "Summarize Selected Text",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "summarize-selection" && info.selectionText) {
    // Open side panel or popup with the summary of selection
    chrome.sidePanel.open({ tabId: tab?.id as number });
    
    // Send message to side panel to summarize this specific text
    setTimeout(() => {
      chrome.runtime.sendMessage({
        type: 'SUMMARIZE_SELECTION',
        text: info.selectionText
      });
    }, 500);
  }
});

// Handle side panel behavior
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch((error) => console.error(error));

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'OPEN_SIDE_PANEL') {
    chrome.sidePanel.open({ tabId: sender.tab?.id as number });
  }
});
