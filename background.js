
// console.log("Background script is running!");

// // Listen for messages from the popup
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log(`Start timer for ${message.durationMs} ms`);
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;

//     case "pauseTimer":
//       console.log("Pause timer message received");
//       chrome.storage.local.get("endTime", (data) => {
//         if (data.endTime) {
//           const timeLeftMs = data.endTime - Date.now();
//           chrome.storage.local.set({ timerState: "paused", timeLeftMs: timeLeftMs });
//           chrome.alarms.clear("focusTimer");
//           sendResponse({ status: "timer_paused", timeLeftMs: timeLeftMs });
//         }
//       });
//       return true; 

//     case "resumeTimer":
//       console.log("Resume timer message received");
//       chrome.storage.local.get("timeLeftMs", (data) => {
//         if (data.timeLeftMs) {
//           const newEndTime = Date.now() + data.timeLeftMs;
//           chrome.storage.local.set({ timerState: "running", endTime: newEndTime });
//           chrome.storage.local.remove("timeLeftMs");
//           chrome.alarms.create("focusTimer", { when: newEndTime });
//           sendResponse({ status: "timer_resumed", endTime: newEndTime });
//         }
//       });
//       return true; 

//     case "stopTimer":
//       console.log("Stop timer message received");
//       chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//       chrome.alarms.clear("focusTimer");
//       sendResponse({ status: "timer_stopped" });
//       break;

//     case "getTimerStatus":
//       chrome.storage.local.get(["timerState", "endTime", "timeLeftMs"], (data) => {
//         if (data.timerState === "running" && data.endTime > Date.now()) {
//           sendResponse({ state: "running", endTime: data.endTime });
//         } else if (data.timerState === "paused") {
//           sendResponse({ state: "paused", timeLeftMs: data.timeLeftMs });
//         } else {
//           sendResponse({ state: "no_timer" });
//         }
//       });
//       return true; 
//   }
// });

// // Listen for when the alarm goes off
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("Alarm 'focusTimer' finished!");
//     chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
    
//     chrome.notifications.create({
//       type: "basic",
//       iconUrl: "icon128.png",
//       title: "Focus Friend",
//       message: "Your focus session is complete!"
//     });
    
//     if (await chrome.offscreen.hasDocument()) {
//       await chrome.offscreen.closeDocument();
//     }
    
//     await chrome.offscreen.createDocument({
//       url: 'offscreen.html',
//       reasons: ['AUDIO_PLAYBACK'],
//       justification: 'To play alarm sound',
//     });
//   }
// });

// // --- NEW!!! SITE BLOCKING LOGIC ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   // We only care about main web pages, not frames inside
//   if (details.frameId !== 0) {
//     return;
//   }

//   // Get the current timer state
//   chrome.storage.local.get(["timerState", "blockedSites"], (data) => {
//     const isTimerRunning = data.timerState === "running";
//     const blockedSites = data.blockedSites || [];

//     // If timer is NOT running, do nothing.
//     if (!isTimerRunning) {
//       return;
//     }
    
//     // Timer is running, so check the block list
//     const url = new URL(details.url);
//     const domain = url.hostname.replace("www.", ""); // "www.youtube.com" -> "youtube.com"

//     if (blockedSites.includes(domain)) {
//       console.log(`BLOCKING navigation to: ${domain}`);
//       // Redirect the tab to our blocked.html page
//       chrome.tabs.update(details.tabId, {
//         url: chrome.runtime.getURL("blocked.html")
//       });
//     }
//   });
// });
console.log("Background script is running!");

// Listen for messages from the popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  
  switch (message.command) {
    case "startBackgroundTimer":
      console.log(`Start timer for ${message.durationMs} ms`);
      const endTime = Date.now() + message.durationMs;
      chrome.storage.local.set({ timerState: "running", endTime: endTime });
      chrome.alarms.create("focusTimer", { when: endTime });
      sendResponse({ status: "timer_started", endTime: endTime });
      break;

    case "pauseTimer":
      console.log("Pause timer message received");
      chrome.storage.local.get("endTime", (data) => {
        if (data.endTime) {
          const timeLeftMs = data.endTime - Date.now();
          chrome.storage.local.set({ timerState: "paused", timeLeftMs: timeLeftMs });
          chrome.alarms.clear("focusTimer");
          sendResponse({ status: "timer_paused", timeLeftMs: timeLeftMs });
        }
      });
      return true; 

    case "resumeTimer":
      console.log("Resume timer message received");
      chrome.storage.local.get("timeLeftMs", (data) => {
        if (data.timeLeftMs) {
          const newEndTime = Date.now() + data.timeLeftMs;
          chrome.storage.local.set({ timerState: "running", endTime: newEndTime });
          chrome.storage.local.remove("timeLeftMs");
          chrome.alarms.create("focusTimer", { when: newEndTime });
          sendResponse({ status: "timer_resumed", endTime: newEndTime });
        }
      });
      return true; 

    case "stopTimer":
      console.log("Stop timer message received");
      chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
      chrome.alarms.clear("focusTimer");
      sendResponse({ status: "timer_stopped" });
      break;

    case "getTimerStatus":
      chrome.storage.local.get(["timerState", "endTime", "timeLeftMs"], (data) => {
        if (data.timerState === "running" && data.endTime > Date.now()) {
          sendResponse({ state: "running", endTime: data.endTime });
        } else if (data.timerState === "paused") {
          sendResponse({ state: "paused", timeLeftMs: data.timeLeftMs });
        } else {
          sendResponse({ state: "no_timer" });
        }
      });
      return true; 
  }
});

// Listen for when the alarm goes off
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === "focusTimer") {
    console.log("Alarm 'focusTimer' finished!");
    chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
    
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon128.png",
      title: "Focus Friend",
      message: "Your focus session is complete!"
    });
    
    if (await chrome.offscreen.hasDocument()) {
      await chrome.offscreen.closeDocument();
    }
    
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['AUDIO_PLAYBACK'],
      justification: 'To play alarm sound',
    });
  }
});

// --- UPDATED SITE BLOCKING LOGIC ---
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId !== 0) return;

  // Get ALL our settings now
  chrome.storage.local.get(
    ["timerState", "blockedSites", "redirectMode", "redirectUrl"], 
    (data) => {
      
    const isTimerRunning = data.timerState === "running";
    const blockedSites = data.blockedSites || [];

    if (!isTimerRunning) return;
    
    const url = new URL(details.url);
    const domain = url.hostname.replace("www.", "");

    if (blockedSites.includes(domain)) {
      console.log(`BLOCKING navigation to: ${domain}`);
      
      // NEW: Check which redirect to use
      if (data.redirectMode === "custom" && data.redirectUrl) {
        // User wants a custom site
        chrome.tabs.update(details.tabId, {
          url: data.redirectUrl
        });
      } else {
        // Default: show our cute page
        chrome.tabs.update(details.tabId, {
          url: chrome.runtime.getURL("blocked.html")
        });
      }
    }
  });
});