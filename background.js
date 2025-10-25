// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (NEW DEBUG VERSION) ---");

// // --- 1. TIMER LOGIC (No changes) ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log("DEBUG: Timer start message received.");
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       console.log("DEBUG: Pause message received.");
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
//       console.log("DEBUG: Resume message received.");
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
//       console.log("DEBUG: Stop message received.");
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

// // --- 2. ALARM LOGIC (No changes) ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("DEBUG: Alarm 'focusTimer' finished!");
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

// // --- 3. "SMART" BLOCKING (API VERSION) ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }
  
//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab) return;
//     if (tab.url !== redirectTarget && tab.url !== "about:blank") {
//       console.log(`DEBUG: --- REDIRECTING tab ${tabId} to ${redirectTarget} ---`);
//       chrome.tabs.update(tabId, { url: redirectTarget });
//     }
//   });
// }

// // This is our only listener!
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId !== 0) return;

//   console.log(`DEBUG: onBeforeNavigate fired for URL: ${details.url}`);

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"], 
//     (data) => {
      
//     console.log("DEBUG: Storage data retrieved:", data);

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) {
//       console.log("DEBUG: Blocker stopped. Reason: Timer is not running.");
//       return;
//     }
//     console.log("DEBUG: Check 1 PASSED: Timer is running.");

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];
    
//     const url = new URL(details.url);
//     const domain = url.hostname.replace("www.", "");
    
//     // 2. Is it a blocked site?
//     if (!blockedSites.includes(domain)) {
//       console.log(`DEBUG: Blocker stopped. Reason: Domain '${domain}' is not in Block List:`, blockedSites);
//       return;
//     }
//     console.log(`DEBUG: Check 2 PASSED: Domain '${domain}' is in Block List.`);
    
//     // 3. Is it on the "Allowed URL" list (for channels)?
//     const fullUrl = details.url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         console.log(`DEBUG: Check 3 ALLOWED (URL): ${fullUrl} starts with ${allowedUrl}`);
//         return; 
//       }
//     }
    
//     // 4. Is it a video page?
//     if (fullUrl.includes("youtube.com/watch?v=")) {
//       console.log("DEBUG: Check 4 DETECTED VIDEO. Calling API...");
//       const videoId = url.searchParams.get("v");
      
//       fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//         .then(response => response.json())
//         .then(videoData => {
//           if (videoData.items && videoData.items.length > 0) {
//             const snippet = videoData.items[0].snippet;
//             const title = snippet.title.toLowerCase();
//             const description = snippet.description.toLowerCase();
//             const channelTitle = snippet.channelTitle.toLowerCase();
            
//             console.log(`DEBUG: API Success. Checking Video: ${title}`);
            
//             for (const keyword of allowedKeywords) {
//               if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                 console.log(`DEBUG: Check 5 ALLOWED (Keyword Match): ${keyword}`);
//                 return;
//               }
//             }
            
//             console.log(`DEBUG: Check 5 FAILED. BLOCKING (No keywords): ${title}`);
//             redirect(details.tabId, data);
            
//           } else {
//             console.log(`DEBUG: API Error. BLOCKING (Video not found or API issue).`);
//             redirect(details.tabId, data);
//           }
//         })
//         .catch(error => {
//           console.error("DEBUG: API Fetch Error:", error);
//           redirect(details.tabId, data);
//         });
        
//       return;
//     }
    
//     // 5. BLOCK IT.
//     console.log(`DEBUG: Check 5 FAILED. BLOCKING (Non-video): ${fullUrl}`);
//     redirect(details.tabId, data);
//   });
// });



// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (HYBRID LISTENER VERSION) ---");

// // --- 1. TIMER LOGIC (No changes) ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log("DEBUG: Timer start message received.");
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       console.log("DEBUG: Pause message received.");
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
//       console.log("DEBUG: Resume message received.");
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
//       console.log("DEBUG: Stop message received.");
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

// // --- 2. ALARM LOGIC (No changes) ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("DEBUG: Alarm 'focusTimer' finished!");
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

// // --- 3. FINAL "SMART" BLOCKING (HYBRID) ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }
  
//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab) return;
//     if (tab.url !== redirectTarget && tab.url !== "about:blank") {
//       console.log(`DEBUG: --- REDIRECTING tab ${tabId} to ${redirectTarget} ---`);
//       chrome.tabs.update(tabId, { url: redirectTarget });
//     }
//   });
// }

// // --- NEW: The Main "Genius" Checking Function ---
// function checkUrl(tabId, url, sourceEvent) {
//   console.log(`DEBUG: ${sourceEvent} fired for URL: ${url}`);

//   // Prevent loops by checking if we are already on a blocked page
//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   if (url === blockedPageUrl) {
//     console.log("DEBUG: Blocker stopped. Reason: Already on blocked page.");
//     return;
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"], 
//     (data) => {
      
//     console.log("DEBUG: Storage data retrieved:", data);

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) {
//       console.log("DEBUG: Blocker stopped. Reason: Timer is not running.");
//       return;
//     }
//     console.log("DEBUG: Check 1 PASSED: Timer is running.");

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];
    
//     const pageUrl = new URL(url);
//     const domain = pageUrl.hostname.replace("www.", "");
    
//     // 2. Is it a blocked site?
//     if (!blockedSites.includes(domain)) {
//       console.log(`DEBUG: Blocker stopped. Reason: Domain '${domain}' is not in Block List.`);
//       return;
//     }
//     console.log(`DEBUG: Check 2 PASSED: Domain '${domain}' is in Block List.`);
    
//     // 3. Is it on the "Allowed URL" list (for channels)?
//     const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         console.log(`DEBUG: Check 3 ALLOWED (URL): ${fullUrl} starts with ${allowedUrl}`);
//         return; 
//       }
//     }
    
//     // 4. Is it a video page?
//     if (fullUrl.includes("youtube.com/watch?v=")) {
//       console.log("DEBUG: Check 4 DETECTED VIDEO. Calling API...");
//       const videoId = pageUrl.searchParams.get("v");
      
//       // If no video ID, block it (it's a malformed URL)
//       if (!videoId) {
//         console.log(`DEBUG: BLOCKING (Malformed video URL)`);
//         redirect(tabId, data);
//         return;
//       }
      
//       fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//         .then(response => response.json())
//         .then(videoData => {
//           if (videoData.items && videoData.items.length > 0) {
//             const snippet = videoData.items[0].snippet;
//             const title = snippet.title.toLowerCase();
//             const description = snippet.description.toLowerCase();
//             const channelTitle = snippet.channelTitle.toLowerCase();
            
//             console.log(`DEBUG: API Success. Checking Video: ${title}`);
            
//             for (const keyword of allowedKeywords) {
//               if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                 console.log(`DEBUG: Check 5 ALLOWED (Keyword Match): ${keyword}`);
//                 return;
//               }
//             }
            
//             console.log(`DEBUG: Check 5 FAILED. BLOCKING (No keywords): ${title}`);
//             redirect(tabId, data);
            
//           } else {
//             console.log(`DEBUG: API Error. BLOCKING (Video not found or API issue).`);
//             redirect(tabId, data);
//           }
//         })
//         .catch(error => {
//           console.error("DEBUG: API Fetch Error:", error);
//           redirect(tabId, data);
//         });
        
//       return;
//     }
    
//     // 5. BLOCK IT.
//     console.log(`DEBUG: Check 5 FAILED. BLOCKING (Non-video): ${fullUrl}`);
//     redirect(tabId, data);
//   });
// }


// // --- LISTENER 1: The "Front Door" Bouncer ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onBeforeNavigate");
//   }
// });

// // --- LISTENER 2: The "Roaming Bouncer" (for SPAs) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });


// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (TRIPLE LISTENER VERSION) ---");

// // --- 1. TIMER LOGIC (No changes) ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log("DEBUG: Timer start message received.");
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       console.log("DEBUG: Pause message received.");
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
//       console.log("DEBUG: Resume message received.");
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
//       console.log("DEBUG: Stop message received.");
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

// // --- 2. ALARM LOGIC (No changes) ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("DEBUG: Alarm 'focusTimer' finished!");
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

// // --- 3. FINAL "SMART" BLOCKING (HYBRID) ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }

//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab) return;
//     if (tab.url !== redirectTarget && tab.url !== "about:blank") {
//       console.log(`DEBUG: --- REDIRECTING tab ${tabId} to ${redirectTarget} ---`);
//       chrome.tabs.update(tabId, { url: redirectTarget });
//     }
//   });
// }

// // --- The Main "Genius" Checking Function ---
// function checkUrl(tabId, url, sourceEvent) {
//   console.log(`DEBUG: ${sourceEvent} fired for URL: ${url}`);

//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
//     console.log("DEBUG: Blocker stopped. Reason: Internal page or already on blocked page.");
//     return;
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"],
//     (data) => {

//     console.log("DEBUG: Storage data retrieved:", data);

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) {
//       console.log("DEBUG: Blocker stopped. Reason: Timer is not running.");
//       return;
//     }
//     console.log("DEBUG: Check 1 PASSED: Timer is running.");

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];

//     let pageUrl;
//     try {
//       pageUrl = new URL(url);
//     } catch (e) {
//         console.log("DEBUG: Blocker stopped. Reason: Invalid URL.");
//         return; // Ignore invalid URLs
//     }

//     const domain = pageUrl.hostname.replace("www.", "");

//     // 2. Is it a blocked site?
//     if (!blockedSites.includes(domain)) {
//       console.log(`DEBUG: Blocker stopped. Reason: Domain '${domain}' is not in Block List.`);
//       return;
//     }
//     console.log(`DEBUG: Check 2 PASSED: Domain '${domain}' is in Block List.`);

//     // 3. Is it on the "Allowed URL" list (for channels)?
//     const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         console.log(`DEBUG: Check 3 ALLOWED (URL): ${fullUrl} starts with ${allowedUrl}`);
//         return;
//       }
//     }

//     // 4. Is it a video page?
//     if (fullUrl.includes("youtube.com/watch?v=")) {
//       console.log("DEBUG: Check 4 DETECTED VIDEO. Calling API...");
//       const videoId = pageUrl.searchParams.get("v");

//       if (!videoId) {
//         console.log(`DEBUG: BLOCKING (Malformed video URL)`);
//         redirect(tabId, data);
//         return;
//       }

//       fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//         .then(response => response.json())
//         .then(videoData => {
//           if (videoData.items && videoData.items.length > 0) {
//             const snippet = videoData.items[0].snippet;
//             const title = snippet.title.toLowerCase();
//             const description = snippet.description.toLowerCase();
//             const channelTitle = snippet.channelTitle.toLowerCase();

//             console.log(`DEBUG: API Success. Checking Video: ${title}`);

//             for (const keyword of allowedKeywords) {
//               if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                 console.log(`DEBUG: Check 5 ALLOWED (Keyword Match): ${keyword}`);
//                 return;
//               }
//             }

//             console.log(`DEBUG: Check 5 FAILED. BLOCKING (No keywords): ${title}`);
//             redirect(tabId, data);

//           } else {
//             console.log(`DEBUG: API Error. BLOCKING (Video not found or API issue).`);
//             redirect(tabId, data);
//           }
//         })
//         .catch(error => {
//           console.error("DEBUG: API Fetch Error:", error);
//           redirect(tabId, data);
//         });

//       return;
//     }

//     // 5. BLOCK IT.
//     console.log(`DEBUG: Check 5 FAILED. BLOCKING (Non-video): ${fullUrl}`);
//     redirect(tabId, data);
//   });
// }


// // --- LISTENER 1: The "Front Door" Bouncer ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onBeforeNavigate");
//   }
// });

// // --- LISTENER 2: The "Roaming Bouncer" (for SPAs) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });

// // --- LISTENER 3: The "Back Button Catcher" ---
// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//     // We check both loading and title change here for safety.
//     if (changeInfo.status === 'loading' || changeInfo.title) {
//         // Added a check to make sure tab.url exists before passing it
//         if(tab.url){
//             checkUrl(tabId, tab.url, "onUpdated (Back Button/Title)");
//         }
//     }
// });


// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (FINAL FIX VERSION) ---");

// // --- 1. TIMER LOGIC (No changes) ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log("DEBUG: Timer start message received.");
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       console.log("DEBUG: Pause message received.");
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
//       console.log("DEBUG: Resume message received.");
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
//       console.log("DEBUG: Stop message received.");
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

// // --- 2. ALARM LOGIC (No changes) ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("DEBUG: Alarm 'focusTimer' finished!");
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

// // --- 3. FINAL "SMART" BLOCKING ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }

//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab) return;
//     // Added check for tab.url existing
//     if (tab.url && tab.url !== redirectTarget && tab.url !== "about:blank") {
//       console.log(`DEBUG: --- REDIRECTING tab ${tabId} to ${redirectTarget} ---`);
//       chrome.tabs.update(tabId, { url: redirectTarget });
//     }
//   });
// }

// // --- The Main "Genius" Checking Function ---
// function checkUrl(tabId, url, sourceEvent) {
//   console.log(`DEBUG: ${sourceEvent} fired for URL: ${url}`);

//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   // Added check for undefined/null url
//   if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
//     console.log("DEBUG: Blocker stopped. Reason: Internal page or already on blocked page.");
//     return;
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"],
//     (data) => {

//     console.log("DEBUG: Storage data retrieved:", data);

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) {
//       console.log("DEBUG: Blocker stopped. Reason: Timer is not running.");
//       return;
//     }
//     console.log("DEBUG: Check 1 PASSED: Timer is running.");

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];

//     let pageUrl;
//     try {
//       pageUrl = new URL(url);
//     } catch (e) {
//         console.log("DEBUG: Blocker stopped. Reason: Invalid URL.");
//         return; // Ignore invalid URLs
//     }

//     const domain = pageUrl.hostname.replace("www.", "");

//     // 2. Is it a blocked site?
//     if (!blockedSites.includes(domain)) {
//       console.log(`DEBUG: Blocker stopped. Reason: Domain '${domain}' is not in Block List.`);
//       return;
//     }
//     console.log(`DEBUG: Check 2 PASSED: Domain '${domain}' is in Block List.`);

//     // 3. Is it on the "Allowed URL" list (for channels)?
//     const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         console.log(`DEBUG: Check 3 ALLOWED (URL): ${fullUrl} starts with ${allowedUrl}`);
//         return;
//       }
//     }

//     // --- NEW CHECK 3.5: Is it a YouTube Search Results page? ---
//     if (fullUrl.startsWith("youtube.com/results")) {
//         console.log(`DEBUG: Check 3.5 ALLOWED (Search Results Page)`);
//         return; // Always allow search results
//     }
//     // --- END NEW CHECK ---

//     // 4. Is it a video page?
//     if (fullUrl.includes("youtube.com/watch?v=")) {
//       console.log("DEBUG: Check 4 DETECTED VIDEO. Calling API...");
//       const videoId = pageUrl.searchParams.get("v");

//       if (!videoId) {
//         console.log(`DEBUG: BLOCKING (Malformed video URL)`);
//         redirect(tabId, data);
//         return;
//       }

//       // Debounce API calls for the same video ID within a short time frame
//       const apiKey = `api_call_${videoId}`;
//       chrome.storage.local.get(apiKey, (apiCallData) => {
//         const now = Date.now();
//         // If we called the API for this video recently (e.g., within 5 seconds), don't call again
//         if (apiCallData[apiKey] && (now - apiCallData[apiKey] < 5000)) {
//           console.log(`DEBUG: API call debounced for video ${videoId}`);
//           // Re-check the result stored from the last call? Or just allow/block based on previous decision?
//           // For simplicity, let's assume if it was allowed once recently, allow again. Need state.
//           // Or, better, store the *decision* for the videoId temporarily.
//           chrome.storage.local.get(`decision_${videoId}`, (decisionData) => {
//             if (decisionData[`decision_${videoId}`] === 'allowed') {
//                console.log(`DEBUG: Allowing debounced video ${videoId} based on previous decision.`);
//                return;
//             } else {
//                // If previous decision was block, or no decision stored, block again?
//                // Let's re-run the check logic but skip fetch if needed.
//                // It's complex. Easiest might be just letting it refetch if debounce fails.
//                // Let's skip debounce for now to ensure correctness, optimize later.
//             }
//           });
//           // return; // Skip API call if uncommented debounce logic
//         }

//         // Store the timestamp of this API call attempt
//         chrome.storage.local.set({ [apiKey]: now });

//         fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//           .then(response => response.json())
//           .then(videoData => {
//             if (videoData.items && videoData.items.length > 0) {
//               const snippet = videoData.items[0].snippet;
//               const title = snippet.title.toLowerCase();
//               const description = snippet.description.toLowerCase();
//               const channelTitle = snippet.channelTitle.toLowerCase();

//               console.log(`DEBUG: API Success. Checking Video: ${title}`);

//               let isAllowed = false;
//               for (const keyword of allowedKeywords) {
//                 if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                   console.log(`DEBUG: Check 5 ALLOWED (Keyword Match): ${keyword}`);
//                   isAllowed = true;
//                   // Store decision for debounce
//                   // chrome.storage.local.set({[`decision_${videoId}`]: 'allowed'});
//                   break; // Stop checking keywords once one matches
//                 }
//               }

//               if (!isAllowed) {
//                 console.log(`DEBUG: Check 5 FAILED. BLOCKING (No keywords): ${title}`);
//                 // Store decision for debounce
//                 // chrome.storage.local.set({[`decision_${videoId}`]: 'blocked'});
//                 redirect(tabId, data);
//               }

//             } else {
//               console.log(`DEBUG: API Error. BLOCKING (Video not found or API issue).`);
//               redirect(tabId, data);
//             }
//           })
//           .catch(error => {
//             console.error("DEBUG: API Fetch Error:", error);
//             redirect(tabId, data);
//           });
//       }); // End debounce wrapper

//       return; // IMPORTANT: Prevent blocking non-video URLs below while API call is pending
//     }

//     // 5. BLOCK IT (Default for non-video, non-allowed URLs)
//     console.log(`DEBUG: Check 5 FAILED. BLOCKING (Non-video, non-allowed URL): ${fullUrl}`);
//     redirect(tabId, data);
//   });
// }


// // --- LISTENER 1: The "Front Door" Bouncer ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onBeforeNavigate");
//   }
// });

// // --- LISTENER 2: The "Roaming Bouncer" (for SPAs) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   // Filter out non-YouTube URLs that might trigger this
//   if (details.frameId === 0 && details.url.includes("youtube.com")) {
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });

// // --- LISTENER 3: The "Back Button Catcher" & Title Updater ---
// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//     // Check status changes (loading, complete) and title changes.
//     // Make sure it's a youtube url before proceeding
//     if (tab.url && tab.url.includes("youtube.com") && (changeInfo.status || changeInfo.title)) {
//         checkUrl(tabId, tab.url, "onUpdated (Status/Title Change)");
//     }
// });



// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (SHORTS FIX VERSION) ---");

// // --- 1. TIMER LOGIC (No changes) ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       console.log("DEBUG: Timer start message received.");
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       console.log("DEBUG: Pause message received.");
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
//       console.log("DEBUG: Resume message received.");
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
//       console.log("DEBUG: Stop message received.");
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

// // --- 2. ALARM LOGIC (No changes) ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("DEBUG: Alarm 'focusTimer' finished!");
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

// // --- 3. FINAL "SMART" BLOCKING ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }

//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab) return;
//     if (tab.url && tab.url !== redirectTarget && tab.url !== "about:blank") {
//       console.log(`DEBUG: --- REDIRECTING tab ${tabId} to ${redirectTarget} ---`);
//       chrome.tabs.update(tabId, { url: redirectTarget });
//     }
//   });
// }

// // --- The Main "Genius" Checking Function ---
// function checkUrl(tabId, url, sourceEvent) {
//   console.log(`DEBUG: ${sourceEvent} fired for URL: ${url}`);

//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
//     console.log("DEBUG: Blocker stopped. Reason: Internal page or already on blocked page.");
//     return;
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"],
//     (data) => {

//     console.log("DEBUG: Storage data retrieved:", data);

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) {
//       console.log("DEBUG: Blocker stopped. Reason: Timer is not running.");
//       return;
//     }
//     console.log("DEBUG: Check 1 PASSED: Timer is running.");

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];

//     let pageUrl;
//     try {
//       pageUrl = new URL(url);
//     } catch (e) {
//         console.log("DEBUG: Blocker stopped. Reason: Invalid URL.");
//         return;
//     }

//     const domain = pageUrl.hostname.replace("www.", "");

//     // 2. Is it a blocked site?
//     if (!blockedSites.includes(domain)) {
//       console.log(`DEBUG: Blocker stopped. Reason: Domain '${domain}' is not in Block List.`);
//       return;
//     }
//     console.log(`DEBUG: Check 2 PASSED: Domain '${domain}' is in Block List.`);

//     // 3. Is it on the "Allowed URL" list (for channels)?
//     const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         console.log(`DEBUG: Check 3 ALLOWED (URL): ${fullUrl} starts with ${allowedUrl}`);
//         return;
//       }
//     }

//     // 3.5: Is it a YouTube Search Results page?
//     if (fullUrl.startsWith("youtube.com/results")) {
//         console.log(`DEBUG: Check 3.5 ALLOWED (Search Results Page)`);
//         return;
//     }

//     // --- NEW LOGIC FOR VIDEOS & SHORTS ---
//     // 4. Is it a video OR a short page?
//     const isVideo = fullUrl.includes("youtube.com/watch?v=");
//     const isShort = fullUrl.startsWith("youtube.com/shorts/");

//     if (isVideo || isShort) {
//       console.log(`DEBUG: Check 4 DETECTED ${isShort ? 'SHORT' : 'VIDEO'}. Calling API...`);
//       let videoId;
//       if (isVideo) {
//         videoId = pageUrl.searchParams.get("v");
//       } else { // It's a Short
//         // Extract ID from youtube.com/shorts/VIDEO_ID
//         const parts = pageUrl.pathname.split('/');
//         videoId = parts[parts.length - 1]; // Get the last part
//       }

//       if (!videoId) {
//         console.log(`DEBUG: BLOCKING (Malformed video/short URL)`);
//         redirect(tabId, data);
//         return;
//       }

//       fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//         .then(response => response.json())
//         .then(videoData => {
//           if (videoData.items && videoData.items.length > 0) {
//             const snippet = videoData.items[0].snippet;
//             const title = snippet.title.toLowerCase();
//             const description = snippet.description.toLowerCase();
//             const channelTitle = snippet.channelTitle.toLowerCase();

//             console.log(`DEBUG: API Success. Checking Content: ${title}`);

//             for (const keyword of allowedKeywords) {
//               // Check title, description, AND channel title now
//               if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                 console.log(`DEBUG: Check 5 ALLOWED (Keyword Match): ${keyword}`);
//                 return; // Found a match, allow it!
//               }
//             }

//             console.log(`DEBUG: Check 5 FAILED. BLOCKING (No keywords): ${title}`);
//             redirect(tabId, data);

//           } else {
//             console.log(`DEBUG: API Error. BLOCKING (Video/Short not found or API issue).`);
//             redirect(tabId, data);
//           }
//         })
//         .catch(error => {
//           console.error("DEBUG: API Fetch Error:", error);
//           redirect(tabId, data);
//         });

//       return; // Stop processing while API call is happening
//     }
//     // --- END NEW VIDEO/SHORT LOGIC ---


//     // 5. BLOCK IT (Default for non-video, non-allowed URLs/pages)
//     console.log(`DEBUG: Check 5 FAILED. BLOCKING (Non-video/short, non-allowed URL): ${fullUrl}`);
//     redirect(tabId, data);
//   });
// }


// // --- LISTENER 1: The "Front Door" Bouncer ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) {
//     checkUrl(details.tabId, details.url, "onBeforeNavigate");
//   }
// });

// // --- LISTENER 2: The "Roaming Bouncer" (for SPAs) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   // Added filter to only check youtube URLs to avoid unnecessary checks
//   if (details.frameId === 0 && details.url.includes("youtube.com")) {
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });

// // --- LISTENER 3: The "Back Button Catcher" & Title Updater ---
// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//     // Only run if status changed or title changed, and it's a youtube url
//     if (tab.url && tab.url.includes("youtube.com") && (changeInfo.status || changeInfo.title)) {
//         checkUrl(tabId, tab.url, "onUpdated (Status/Title Change)");
//     }
// });





// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- Background Script Loaded ---");

// // --- 1. TIMER LOGIC ---
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   switch (message.command) {
//     case "startBackgroundTimer":
//       const endTime = Date.now() + message.durationMs;
//       chrome.storage.local.set({ timerState: "running", endTime: endTime });
//       chrome.alarms.create("focusTimer", { when: endTime });
//       sendResponse({ status: "timer_started", endTime: endTime });
//       break;
//     case "pauseTimer":
//       chrome.storage.local.get("endTime", (data) => {
//         if (data.endTime) {
//           const timeLeftMs = data.endTime - Date.now();
//           if (timeLeftMs > 0) { // Only pause if time is left
//             chrome.storage.local.set({ timerState: "paused", timeLeftMs: timeLeftMs });
//             chrome.alarms.clear("focusTimer");
//             sendResponse({ status: "timer_paused", timeLeftMs: timeLeftMs });
//           } else { // Timer already finished but state wasn't cleared
//              chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//              chrome.alarms.clear("focusTimer");
//              sendResponse({ status: "timer_stopped" });
//           }
//         } else {
//              sendResponse({ status: "timer_stopped" }); // No timer was running
//         }
//       });
//       return true;
//     case "resumeTimer":
//       chrome.storage.local.get("timeLeftMs", (data) => {
//         if (data.timeLeftMs) {
//           const newEndTime = Date.now() + data.timeLeftMs;
//           chrome.storage.local.set({ timerState: "running", endTime: newEndTime });
//           chrome.storage.local.remove("timeLeftMs");
//           chrome.alarms.create("focusTimer", { when: newEndTime });
//           sendResponse({ status: "timer_resumed", endTime: newEndTime });
//         } else {
//             // No paused time found, maybe timer was stopped
//             sendResponse({status: "no_timer"});
//         }
//       });
//       return true;
//     case "stopTimer":
//       chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//       chrome.alarms.clear("focusTimer");
//       sendResponse({ status: "timer_stopped" });
//       break;
//     case "getTimerStatus":
//       chrome.storage.local.get(["timerState", "endTime", "timeLeftMs"], (data) => {
//         if (data.timerState === "running" && data.endTime && data.endTime > Date.now()) {
//           sendResponse({ state: "running", endTime: data.endTime });
//         } else if (data.timerState === "paused" && data.timeLeftMs && data.timeLeftMs > 0) {
//           sendResponse({ state: "paused", timeLeftMs: data.timeLeftMs });
//         } else {
//           // Clean up potentially expired timer state if needed
//           if (data.timerState) {
//               chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//               chrome.alarms.clear("focusTimer");
//           }
//           sendResponse({ state: "no_timer" });
//         }
//       });
//       return true;
//   }
// });

// // --- 2. ALARM LOGIC ---
// chrome.alarms.onAlarm.addListener(async (alarm) => {
//   if (alarm.name === "focusTimer") {
//     console.log("Alarm 'focusTimer' finished!");
//     // Ensure state is cleared even if message listener cleanup failed
//     chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);

//     chrome.notifications.create({
//       type: "basic",
//       iconUrl: "icon128.png",
//       title: "Focus Friend",
//       message: "Your focus session is complete!"
//     });
//     // Play sound using offscreen document
//     try {
//         if (await chrome.offscreen.hasDocument()) {
//             await chrome.offscreen.closeDocument();
//         }
//         await chrome.offscreen.createDocument({
//             url: 'offscreen.html',
//             reasons: ['AUDIO_PLAYBACK'],
//             justification: 'To play alarm sound',
//         });
//     } catch (error) {
//         console.error("Failed to play sound via offscreen document:", error);
//     }
//   }
// });

// // --- 3. SMART BLOCKING LOGIC ---

// // Helper function to redirect
// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }

//   chrome.tabs.get(tabId, (tab) => {
//     // Check if tab still exists and URL is valid
//     if (chrome.runtime.lastError || !tab || !tab.url) return;
//     // Prevent redirect loops and errors on internal pages
//     if (tab.url !== redirectTarget && !tab.url.startsWith('chrome://') && !tab.url.startsWith('about:')) {
//       console.log(`Redirecting tab ${tabId} to ${redirectTarget}`);
//       chrome.tabs.update(tabId, { url: redirectTarget }).catch(err => console.error("Redirect failed:", err));
//     }
//   });
// }

// // --- The Main Checking Function ---
// function checkUrl(tabId, url, sourceEvent) {
//   // console.log(`${sourceEvent} fired for URL: ${url}`); // Keep this one for minimal debugging if needed

//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
//     return; // Ignore internal pages
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl"],
//     (data) => {

//     if (!data || chrome.runtime.lastError) {
//         console.error("Error retrieving storage data:", chrome.runtime.lastError);
//         return;
//     }

//     const isTimerRunning = data.timerState === "running";
//     if (!isTimerRunning) return; // Timer not running

//     const blockedSites = data.blockedSites || [];
//     const allowedUrls = data.allowedUrls || [];
//     const allowedKeywords = data.allowedKeywords || [];

//     let pageUrl;
//     try {
//       pageUrl = new URL(url);
//     } catch (e) {
//         return; // Ignore invalid URLs
//     }
//     const domain = pageUrl.hostname.replace("www.", "");

//     // Check 1: Is it a blocked site?
//     if (!blockedSites.includes(domain)) return; // Not blocked

//     // Check 2: Is it on the Allowed URL list?
//     const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//     for (const allowedUrl of allowedUrls) {
//       if (fullUrl.startsWith(allowedUrl)) {
//         // console.log(`Allowing (URL): ${fullUrl}`);
//         return; // Allowed by URL
//       }
//     }

//     // Check 3: Is it a YouTube Search Results page?
//     if (fullUrl.startsWith("youtube.com/results")) {
//         // console.log(`Allowing (Search Results Page)`);
//         return; // Always allow search
//     }

//     // Check 4: Is it a video or short? -> Call API
//     const isVideo = fullUrl.includes("youtube.com/watch?v=");
//     const isShort = fullUrl.startsWith("youtube.com/shorts/");

//     if ((isVideo || isShort) && YOUTUBE_API_KEY !== "YOUR_API_KEY_GOES_HERE") { // Added check for valid API key
//       let videoId;
//       if (isVideo) {
//         videoId = pageUrl.searchParams.get("v");
//       } else {
//         const parts = pageUrl.pathname.split('/');
//         videoId = parts[parts.length - 1];
//       }

//       if (!videoId) {
//         console.log(`Blocking (Malformed video/short URL)`);
//         redirect(tabId, data);
//         return;
//       }

//       // Simple debounce: Check if we recently processed this exact URL in this tab
//       const lastCheckKey = `last_check_${tabId}_${videoId}`;
//       chrome.storage.local.get(lastCheckKey, (checkData) => {
//         const now = Date.now();
//         if (checkData[lastCheckKey] && (now - checkData[lastCheckKey] < 3000)) { // 3 second debounce
//            // console.log(`Debounced check for ${videoId}`);
//            return;
//         }
//         chrome.storage.local.set({ [lastCheckKey]: now }); // Update last check time

//         fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//           .then(response => response.json())
//           .then(videoData => {
//             if (videoData.items && videoData.items.length > 0) {
//               const snippet = videoData.items[0].snippet;
//               const title = snippet.title.toLowerCase();
//               const description = snippet.description.toLowerCase();
//               const channelTitle = snippet.channelTitle.toLowerCase();
//               // console.log(`API Success. Checking: ${title}`);

//               for (const keyword of allowedKeywords) {
//                 if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                   // console.log(`Allowing (Keyword Match): ${keyword}`);
//                   return; // Found match, allow!
//                 }
//               }
//               // No match found after checking all keywords
//               console.log(`Blocking (No keywords): ${title}`);
//               redirect(tabId, data);

//             } else { // API returned no items
//               console.log(`Blocking (API Error/Not Found)`);
//               redirect(tabId, data);
//             }
//           })
//           .catch(error => { // Network error or fetch failed
//             console.error("API Fetch Error:", error);
//             redirect(tabId, data); // Block on error to be safe
//           });
//       }); // End debounce get
//       return; // Let API call proceed
//     } else if (isVideo || isShort) {
//         // API key is missing, treat video/short as blocked by default
//         console.log("Blocking video/short - API Key missing.");
//         redirect(tabId, data);
//         return;
//     }


//     // Check 5: Block everything else (non-video, not allowed URL)
//     // console.log(`Blocking (Non-video/short, non-allowed URL): ${fullUrl}`);
//     redirect(tabId, data);
//   });
// }


// // --- LISTENER 1: "Front Door" Bouncer ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) { // Only main frame
//     checkUrl(details.tabId, details.url, "onBeforeNavigate");
//   }
// });

// // --- LISTENER 2: "Roaming Bouncer" (for SPAs like YouTube navigation) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   if (details.frameId === 0 && details.url.includes("youtube.com")) { // Only main frame and YouTube
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });

// // --- LISTENER 3: "Back Button Catcher" & Title/Status Updater ---
// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//     // Check if status changed to 'loading' or 'complete', or if title changed significantly
//     // Only check YouTube URLs to avoid running on every tab update
//     if (tab.url && tab.url.includes("youtube.com") && (changeInfo.status || changeInfo.title)) {
//         checkUrl(tabId, tab.url, "onUpdated");
//     }
// });



const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

console.log("--- BACKGROUND SCRIPT LOADED (STRICT MODE VERSION) ---");

// --- 1. TIMER LOGIC (No changes) ---
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.command) {
    case "startBackgroundTimer":
      console.log("DEBUG: Timer start message received."); // Keep minimal logs
      const endTime = Date.now() + message.durationMs;
      chrome.storage.local.set({ timerState: "running", endTime: endTime });
      chrome.alarms.create("focusTimer", { when: endTime });
      sendResponse({ status: "timer_started", endTime: endTime });
      break;
    case "pauseTimer":
      chrome.storage.local.get("endTime", (data) => {
        if (data.endTime) {
          const timeLeftMs = data.endTime - Date.now();
          if (timeLeftMs > 0) {
            chrome.storage.local.set({ timerState: "paused", timeLeftMs: timeLeftMs });
            chrome.alarms.clear("focusTimer");
            sendResponse({ status: "timer_paused", timeLeftMs: timeLeftMs });
          } else {
             chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
             chrome.alarms.clear("focusTimer");
             sendResponse({ status: "timer_stopped" });
          }
        } else {
             sendResponse({ status: "timer_stopped" });
        }
      });
      return true;
    case "resumeTimer":
      chrome.storage.local.get("timeLeftMs", (data) => {
        if (data.timeLeftMs) {
          const newEndTime = Date.now() + data.timeLeftMs;
          chrome.storage.local.set({ timerState: "running", endTime: newEndTime });
          chrome.storage.local.remove("timeLeftMs");
          chrome.alarms.create("focusTimer", { when: newEndTime });
          sendResponse({ status: "timer_resumed", endTime: newEndTime });
        } else {
            sendResponse({status: "no_timer"});
        }
      });
      return true;
    case "stopTimer":
      chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
      chrome.alarms.clear("focusTimer");
      sendResponse({ status: "timer_stopped" });
      break;
    case "getTimerStatus":
      chrome.storage.local.get(["timerState", "endTime", "timeLeftMs"], (data) => {
        if (data.timerState === "running" && data.endTime && data.endTime > Date.now()) {
          sendResponse({ state: "running", endTime: data.endTime });
        } else if (data.timerState === "paused" && data.timeLeftMs && data.timeLeftMs > 0) {
          sendResponse({ state: "paused", timeLeftMs: data.timeLeftMs });
        } else {
          if (data.timerState) {
              chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
              chrome.alarms.clear("focusTimer");
          }
          sendResponse({ state: "no_timer" });
        }
      });
      return true;
  }
});

// --- 2. ALARM LOGIC (No changes) ---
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
    try {
        if (await chrome.offscreen.hasDocument()) {
            await chrome.offscreen.closeDocument();
        }
        await chrome.offscreen.createDocument({
            url: 'offscreen.html',
            reasons: ['AUDIO_PLAYBACK'],
            justification: 'To play alarm sound',
        });
    } catch (error) {
        console.error("Failed to play sound via offscreen document:", error);
    }
  }
});

// --- 3. SMART BLOCKING LOGIC ---

function redirect(tabId, data) {
  let redirectTarget;
  if (data.redirectMode === "custom" && data.redirectUrl) {
    redirectTarget = data.redirectUrl;
  } else {
    redirectTarget = chrome.runtime.getURL("blocked.html");
  }
  chrome.tabs.get(tabId, (tab) => {
    if (chrome.runtime.lastError || !tab || !tab.url) return;
    if (tab.url !== redirectTarget && !tab.url.startsWith('chrome://') && !tab.url.startsWith('about:')) {
      console.log(`Redirecting tab ${tabId} to ${redirectTarget}`);
      chrome.tabs.update(tabId, { url: redirectTarget }).catch(err => console.error("Redirect failed:", err));
    }
  });
}

function checkUrl(tabId, url, sourceEvent) {
  // console.log(`${sourceEvent} fired for URL: ${url}`); // Minimal debug log

  const blockedPageUrl = chrome.runtime.getURL("blocked.html");
  if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
    return;
  }

  chrome.storage.local.get(
    // Added 'strictMode' to the list of things we fetch
    ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl", "strictMode"],
    (data) => {

    if (!data || chrome.runtime.lastError) {
      console.error("Error retrieving storage data:", chrome.runtime.lastError);
      return;
    }

    const isTimerRunning = data.timerState === "running";
    if (!isTimerRunning) return; // Timer not running

    const blockedSites = data.blockedSites || [];
    let pageUrl;
    try {
      pageUrl = new URL(url);
    } catch (e) { return; } // Ignore invalid URLs
    const domain = pageUrl.hostname.replace("www.", "");

    // 1. Is it a blocked site?
    if (!blockedSites.includes(domain)) return; // Not blocked

    // --- NEW: Strict Mode Check ---
    if (data.strictMode) {
        console.log(`STRICT MODE BLOCKING: ${url}`);
        redirect(tabId, data);
        return; // Stop all further checks if strict mode is on
    }
    // --- End Strict Mode Check ---


    // --- Normal ("Smart") Mode Logic ---
    const allowedUrls = data.allowedUrls || [];
    const allowedKeywords = data.allowedKeywords || [];

    // 2. Is it on the Allowed URL list?
    const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
    for (const allowedUrl of allowedUrls) {
      if (fullUrl.startsWith(allowedUrl)) {
        // console.log(`Allowing (URL): ${fullUrl}`);
        return; // Allowed by URL
      }
    }

    // 3. Is it a YouTube Search Results page?
    if (fullUrl.startsWith("youtube.com/results")) {
        // console.log(`Allowing (Search Results Page)`);
        return; // Always allow search
    }

    // 4. Is it a video or short? -> Call API
    const isVideo = fullUrl.includes("youtube.com/watch?v=");
    const isShort = fullUrl.startsWith("youtube.com/shorts/");

    if ((isVideo || isShort) && YOUTUBE_API_KEY !== "YOUR_API_KEY_GOES_HERE") {
      let videoId;
      if (isVideo) { videoId = pageUrl.searchParams.get("v"); }
      else { const parts = pageUrl.pathname.split('/'); videoId = parts[parts.length - 1]; }

      if (!videoId) {
        console.log(`Blocking (Malformed video/short URL)`);
        redirect(tabId, data); return;
      }

      const lastCheckKey = `last_check_${tabId}_${videoId}`;
      chrome.storage.local.get(lastCheckKey, (checkData) => {
        const now = Date.now();
        if (checkData[lastCheckKey] && (now - checkData[lastCheckKey] < 3000)) { return; } // Debounce
        chrome.storage.local.set({ [lastCheckKey]: now });

        fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
          .then(response => response.json())
          .then(videoData => {
            if (videoData.items && videoData.items.length > 0) {
              const snippet = videoData.items[0].snippet;
              const title = snippet.title.toLowerCase();
              const description = snippet.description.toLowerCase();
              const channelTitle = snippet.channelTitle.toLowerCase();

              for (const keyword of allowedKeywords) {
                if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
                  // console.log(`Allowing (Keyword Match): ${keyword}`);
                  return; // Allow!
                }
              }
              // No match
              console.log(`Blocking (No keywords): ${title}`);
              redirect(tabId, data);
            } else { // API error/not found
              console.log(`Blocking (API Error/Not Found)`);
              redirect(tabId, data);
            }
          })
          .catch(error => { // Fetch error
            console.error("API Fetch Error:", error);
            redirect(tabId, data);
          });
      });
      return; // Let API call proceed
    } else if (isVideo || isShort) {
        console.log("Blocking video/short - API Key missing.");
        redirect(tabId, data); return;
    }

    // 5. Block everything else (non-video, not allowed URL)
    // console.log(`Blocking (Non-video/short, non-allowed URL): ${fullUrl}`);
    redirect(tabId, data);
  });
}


// --- LISTENER 1: "Front Door" ---
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId === 0) { checkUrl(details.tabId, details.url, "onBeforeNavigate"); }
});

// --- LISTENER 2: "Roaming Bouncer" (SPAs) ---
chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
  if (details.frameId === 0 && details.url.includes("youtube.com")) { checkUrl(details.tabId, details.url, "onHistoryStateUpdated"); }
});

// --- LISTENER 3: "Back Button" / Title/Status Updater ---
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (tab.url && tab.url.includes("youtube.com") && (changeInfo.status || changeInfo.title)) {
        checkUrl(tabId, tab.url, "onUpdated");
    }
});