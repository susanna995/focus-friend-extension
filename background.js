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


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.command === "checkYouTubeUrl" && message.url) {
    console.log("Focus Friend: Checking video change from content script:", message.url);
    checkUrl(sender.tab.id, message.url, "fromContentScript");
    sendResponse({ status: "url_checked" });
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
chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
  if (details.url.includes("youtube.com/watch")) {
    console.log("Focus Friend: Checking video change from content script:", details.url);
    chrome.tabs.sendMessage(details.tabId, { type: "CHECK_VIDEO" });
  }
});




// const YOUTUBE_API_KEY = "AIzaSyCnUkBoBh3JsmvRY0VE_HeWv-ynSLZlVLU"; // <-- MAKE SURE TO PASTE YOUR KEY!

// console.log("--- BACKGROUND SCRIPT LOADED (STRICT MODE VERSION) ---");

// // --------------------------
// // Helper: safe sendMessage to a tab
// // --------------------------
// function safeSendMessageToTab(tabId, message) {
//   return new Promise((resolve) => {
//     // Guard: tabId may be undefined/null for some events
//     if (!tabId && message && message.tabId) tabId = message.tabId;
//     if (!tabId) {
//       resolve({ success: false, error: "no_tab_id" });
//       return;
//     }

//     chrome.tabs.sendMessage(tabId, message, (response) => {
//       // If the content script is not present, chrome.runtime.lastError will be set.
//       if (chrome.runtime.lastError) {
//         // Silently ignore - there's no receiver (content script not present on that tab)
//         // console.debug("safeSendMessage: no receiver for tab", tabId);
//         resolve({ success: false, error: chrome.runtime.lastError.message });
//         return;
//       }
//       resolve({ success: true, response });
//     });
//   });
// }

// // --------------------------
// // Single message listener (handles timer commands + checks from content)
// // --------------------------
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//   // Timer/Control commands (start/pause/resume/stop/getStatus)
//   if (message && message.command && typeof message.command === "string") {
//     switch (message.command) {
//       case "startBackgroundTimer": {
//         console.log("DEBUG: Timer start message received.");
//         const endTime = Date.now() + message.durationMs;
//         chrome.storage.local.set({ timerState: "running", endTime: endTime });
//         chrome.alarms.create("focusTimer", { when: endTime });
//         sendResponse({ status: "timer_started", endTime: endTime });
//         break;
//       }
//       case "pauseTimer": {
//         chrome.storage.local.get("endTime", (data) => {
//           if (data.endTime) {
//             const timeLeftMs = data.endTime - Date.now();
//             if (timeLeftMs > 0) {
//               chrome.storage.local.set({ timerState: "paused", timeLeftMs: timeLeftMs });
//               chrome.alarms.clear("focusTimer");
//               sendResponse({ status: "timer_paused", timeLeftMs: timeLeftMs });
//             } else {
//               chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//               chrome.alarms.clear("focusTimer");
//               sendResponse({ status: "timer_stopped" });
//             }
//           } else {
//             sendResponse({ status: "timer_stopped" });
//           }
//         });
//         // indicate async response
//         return true;
//       }
//       case "resumeTimer": {
//         chrome.storage.local.get("timeLeftMs", (data) => {
//           if (data.timeLeftMs) {
//             const newEndTime = Date.now() + data.timeLeftMs;
//             chrome.storage.local.set({ timerState: "running", endTime: newEndTime });
//             chrome.storage.local.remove("timeLeftMs");
//             chrome.alarms.create("focusTimer", { when: newEndTime });
//             sendResponse({ status: "timer_resumed", endTime: newEndTime });
//           } else {
//             sendResponse({ status: "no_timer" });
//           }
//         });
//         return true;
//       }
//       case "stopTimer": {
//         chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//         chrome.alarms.clear("focusTimer");
//         sendResponse({ status: "timer_stopped" });
//         break;
//       }
//       case "getTimerStatus": {
//         chrome.storage.local.get(["timerState", "endTime", "timeLeftMs"], (data) => {
//           if (data.timerState === "running" && data.endTime && data.endTime > Date.now()) {
//             sendResponse({ state: "running", endTime: data.endTime });
//           } else if (data.timerState === "paused" && data.timeLeftMs && data.timeLeftMs > 0) {
//             sendResponse({ state: "paused", timeLeftMs: data.timeLeftMs });
//           } else {
//             if (data.timerState) {
//               chrome.storage.local.remove(["timerState", "endTime", "timeLeftMs"]);
//               chrome.alarms.clear("focusTimer");
//             }
//             sendResponse({ state: "no_timer" });
//           }
//         });
//         return true;
//       }

//       // Custom messages from content script
//       case "checkYouTubeUrl": {
//         // content script may call this on navigation
//         if (message.url && sender && sender.tab) {
//           console.log("Focus Friend: Checking video change from content script:", message.url);
//           checkUrl(sender.tab.id, message.url, "fromContentScript");
//           sendResponse({ status: "url_checked" });
//         } else {
//           sendResponse({ status: "missing_info" });
//         }
//         break;
//       }
//       default: {
//         // Unhandled command
//         // console.debug("runtime.onMessage unknown command:", message.command);
//         sendResponse({ status: "unknown_command" });
//         break;
//       }
//     }
//   } else if (message && message.type === "CHECK_VIDEO") {
//     // older schema - keep compatibility if content scripts send this
//     if (sender && sender.tab && sender.tab.id) {
//       safeSendMessageToTab(sender.tab.id, { type: "CHECK_VIDEO" }).then(() => {
//         sendResponse({ status: "forwarded" });
//       });
//       return true;
//     } else {
//       sendResponse({ status: "no_tab" });
//     }
//   } else {
//     // Unknown message shape
//     sendResponse({ status: "noop" });
//   }

//   // For sync responses we've already called sendResponse
//   return false;
// });

// // --------------------------
// // 2. ALARM LOGIC (No changes)
// // --------------------------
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
//     try {
//       if (await chrome.offscreen.hasDocument()) {
//         await chrome.offscreen.closeDocument();
//       }
//       await chrome.offscreen.createDocument({
//         url: 'offscreen.html',
//         reasons: ['AUDIO_PLAYBACK'],
//         justification: 'To play alarm sound',
//       });
//     } catch (error) {
//       console.error("Failed to play sound via offscreen document:", error);
//     }
//   }
// });

// // --------------------------
// // 3. SMART BLOCKING LOGIC (unchanged, but we guard messengers)
// // --------------------------

// function redirect(tabId, data) {
//   let redirectTarget;
//   if (data && data.redirectMode === "custom" && data.redirectUrl) {
//     redirectTarget = data.redirectUrl;
//   } else {
//     redirectTarget = chrome.runtime.getURL("blocked.html");
//   }
//   chrome.tabs.get(tabId, (tab) => {
//     if (chrome.runtime.lastError || !tab || !tab.url) return;
//     if (tab.url !== redirectTarget && !tab.url.startsWith('chrome://') && !tab.url.startsWith('about:')) {
//       console.log(`Redirecting tab ${tabId} to ${redirectTarget}`);
//       chrome.tabs.update(tabId, { url: redirectTarget }).catch(err => console.error("Redirect failed:", err));
//     }
//   });
// }

// function checkUrl(tabId, url, sourceEvent) {
//   const blockedPageUrl = chrome.runtime.getURL("blocked.html");
//   if (!url || url.startsWith('chrome://') || url.startsWith('about:') || url.startsWith(blockedPageUrl)) {
//     return;
//   }

//   chrome.storage.local.get(
//     ["timerState", "blockedSites", "allowedUrls", "allowedKeywords", "redirectMode", "redirectUrl", "strictMode"],
//     (data) => {
//       if (!data || chrome.runtime.lastError) {
//         console.error("Error retrieving storage data:", chrome.runtime.lastError);
//         return;
//       }

//       const isTimerRunning = data.timerState === "running";
//       if (!isTimerRunning) return; // Timer not running

//       const blockedSites = data.blockedSites || [];
//       let pageUrl;
//       try {
//         pageUrl = new URL(url);
//       } catch (e) { return; } // Ignore invalid URLs
//       const domain = pageUrl.hostname.replace("www.", "");

//       // 1. Is it a blocked site?
//       if (!blockedSites.includes(domain)) return; // Not blocked

//       // --- NEW: Strict Mode Check ---
//       if (data.strictMode) {
//         console.log(`STRICT MODE BLOCKING: ${url}`);
//         redirect(tabId, data);
//         return; // Stop all further checks if strict mode is on
//       }
//       // --- End Strict Mode Check ---

//       // --- Normal ("Smart") Mode Logic ---
//       const allowedUrls = data.allowedUrls || [];
//       const allowedKeywords = data.allowedKeywords || [];

//       // 2. Is it on the Allowed URL list?
//       const fullUrl = url.replace("www.", "").replace("https://", "").replace("http://", "");
//       for (const allowedUrl of allowedUrls) {
//         if (fullUrl.startsWith(allowedUrl)) {
//           return; // Allowed by URL
//         }
//       }

//       // 3. Is it a YouTube Search Results page?
//       if (fullUrl.startsWith("youtube.com/results")) {
//         return; // Always allow search
//       }

//       // 4. Is it a video or short? -> Call API
//       const isVideo = fullUrl.includes("youtube.com/watch?v=");
//       const isShort = fullUrl.startsWith("youtube.com/shorts/");

//       if ((isVideo || isShort) && YOUTUBE_API_KEY) {
//         let videoId;
//         if (isVideo) { videoId = pageUrl.searchParams.get("v"); }
//         else { const parts = pageUrl.pathname.split('/'); videoId = parts[parts.length - 1]; }

//         if (!videoId) {
//           console.log(`Blocking (Malformed video/short URL)`);
//           redirect(tabId, data); return;
//         }

//         const lastCheckKey = `last_check_${tabId}_${videoId}`;
//         chrome.storage.local.get(lastCheckKey, (checkData) => {
//           const now = Date.now();
//           if (checkData[lastCheckKey] && (now - checkData[lastCheckKey] < 3000)) { return; } // Debounce
//           chrome.storage.local.set({ [lastCheckKey]: now });

//           fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${YOUTUBE_API_KEY}`)
//             .then(response => response.json())
//             .then(videoData => {
//               if (videoData.items && videoData.items.length > 0) {
//                 const snippet = videoData.items[0].snippet;
//                 const title = snippet.title.toLowerCase();
//                 const description = snippet.description.toLowerCase();
//                 const channelTitle = snippet.channelTitle.toLowerCase();

//                 for (const keyword of allowedKeywords) {
//                   if (title.includes(keyword) || description.includes(keyword) || channelTitle.includes(keyword)) {
//                     return; // Allow!
//                   }
//                 }
//                 // No match
//                 console.log(`Blocking (No keywords): ${title}`);
//                 redirect(tabId, data);
//               } else { // API error/not found
//                 console.log(`Blocking (API Error/Not Found)`);
//                 redirect(tabId, data);
//               }
//             })
//             .catch(error => { // Fetch error
//               console.error("API Fetch Error:", error);
//               redirect(tabId, data);
//             });
//         });
//         return; // Let API call proceed
//       } else if (isVideo || isShort) {
//         console.log("Blocking video/short - API Key missing.");
//         redirect(tabId, data); return;
//       }

//       // 5. Block everything else (non-video, not allowed URL)
//       redirect(tabId, data);
//     }
//   );
// }

// // --- LISTENER 1: "Front Door" ---
// chrome.webNavigation.onBeforeNavigate.addListener((details) => {
//   if (details.frameId === 0) { checkUrl(details.tabId, details.url, "onBeforeNavigate"); }
// });

// // --- LISTENER 2: "Roaming Bouncer" (SPAs) ---
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   if (details.frameId === 0 && details.url.includes("youtube.com")) {
//     checkUrl(details.tabId, details.url, "onHistoryStateUpdated");
//   }
// });

// // --- LISTENER 3: "Back Button" / Title/Status Updater ---
// chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
//   if (tab.url && tab.url.includes("youtube.com") && (changeInfo.status || changeInfo.title)) {
//     checkUrl(tabId, tab.url, "onUpdated");
//   }
// });

// // Optional: If you want background to also notify content script of changes,
// // use safeSendMessageToTab to avoid console errors. Example (commented):
// /*
// chrome.webNavigation.onHistoryStateUpdated.addListener((details) => {
//   if (details.url.includes("youtube.com/watch")) {
//     safeSendMessageToTab(details.tabId, { type: "CHECK_VIDEO" }).then((res) => {
//       // res may indicate success:false if no content script exists on that tab
//       if (!res.success) {
//         // console.debug("No content-script on that tab (expected for blocked pages).");
//       }
//     });
//   }
// });
// */

