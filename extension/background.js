const API_URL = "http://localhost:8000/api/scan";

// Listen for tab updates to scan URLs
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    const url = tab.url;
    
    // Ignore internal pages
    if (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("about:") || url.includes("localhost:3000")) {
      return;
    }
    
    console.log(`[SecureClick] Scanning URL: ${url}`);
    
    // Call backend API
    fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url: url })
    })
    .then(response => response.json())
    .then(data => {
      console.log("[SecureClick] Scan response received:", data);
      
      // Save result in local extension storage for the popup
      chrome.storage.local.set({ [tab.url]: data });
      
      // Flag dangerous domains (Risk score >= 71)
      if (data.risk_score >= 71) {
        // Show notification banner
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icon.png",
          title: "⚠ SecureClick Dangerous Link Warning",
          message: `DANGEROUS WEBSITE BLOCK: ${data.domain} (Risk score: ${data.risk_score}/100). This page may attempt to steal credentials or distribute malware. Proceed with caution.`,
          priority: 2
        });
      }
    })
    .catch(error => {
      console.error("[SecureClick] Error scanning URL:", error);
    });
  }
});
