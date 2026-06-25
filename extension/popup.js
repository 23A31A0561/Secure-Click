document.addEventListener("DOMContentLoaded", () => {
  const statusTitle = document.getElementById("status-title");
  const statusBadge = document.getElementById("status-badge");
  const scoreCircle = document.getElementById("score-circle");
  const scoreVal = document.getElementById("score-val");
  const urlText = document.getElementById("url-text");

  // Query active tab
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs.length === 0) return;
    const activeTab = tabs[0];
    const url = activeTab.url;
    
    urlText.textContent = url;
    
    if (url.startsWith("chrome://") || url.startsWith("edge://") || url.startsWith("about:")) {
      statusTitle.textContent = "Protected Internal Page";
      statusBadge.style.display = "inline-block";
      statusBadge.textContent = "Safe Settings";
      statusBadge.className = "status-badge safe";
      return;
    }

    // Try fetching from storage first
    chrome.storage.local.get([url], (result) => {
      const data = result[url];
      if (data) {
        displayResults(data);
      } else {
        // Trigger manual scan from popup if not cached
        statusTitle.textContent = "Scanning Website...";
        fetch("http://localhost:8000/api/scan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ url: url })
        })
        .then(response => response.json())
        .then(scanData => {
          // Cache scan
          chrome.storage.local.set({ [url]: scanData });
          displayResults(scanData);
        })
        .catch(err => {
          statusTitle.textContent = "Offline or API Error";
          urlText.textContent = "Please make sure backend dev server is running on http://localhost:8000";
        });
      }
    });
  });

  function displayResults(data) {
    statusTitle.textContent = data.status === "safe" ? "This Site is Verified Safe" : data.status === "suspicious" ? "Warning: Suspicious Link" : "Danger: Malicious Threat";
    
    // Status Badge
    statusBadge.style.display = "inline-block";
    statusBadge.textContent = data.threat_type || data.status;
    statusBadge.className = `status-badge ${data.status}`;
    
    // Risk Score
    scoreCircle.style.display = "flex";
    scoreVal.textContent = data.risk_score;
    
    // Dynamic border color based on score
    if (data.risk_score <= 30) {
      scoreCircle.style.borderColor = "#10B981";
      scoreVal.style.color = "#10B981";
    } else if (data.risk_score <= 70) {
      scoreCircle.style.borderColor = "#F59E0B";
      scoreVal.style.color = "#F59E0B";
    } else {
      scoreCircle.style.borderColor = "#EF4444";
      scoreVal.style.color = "#EF4444";
    }
  }
});
