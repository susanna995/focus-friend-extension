// console.log("Focus Friend content script loaded on YouTube!");

// let isFocusSessionActive = false;
// let observer = null;

// // Function to check storage for active timer state
// function checkTimerStatus() {
//     try {
//         // Check if the chrome.runtime and chrome.storage APIs are available
//         if (!chrome || !chrome.runtime || !chrome.storage || !chrome.storage.local) {
//             console.log("Focus Friend: Extension context may be invalidated, stopping checks.");
//             // Optionally clear the interval if context is gone
//              if (typeof statusCheckInterval !== 'undefined') clearInterval(statusCheckInterval);
//             return; // Stop trying if the context is gone
//         }

//         chrome.storage.local.get("timerState", (data) => {
//             // --- ADDED THIS CHECK ---
//             if (chrome.runtime.lastError) {
//                 // This will catch the "Extension context invalidated" error silently
//                 // console.error("Focus Friend Error reading timerState:", chrome.runtime.lastError.message);
//                 isFocusSessionActive = false; // Assume inactive if we can't read storage
//                 stopObserver(); // Stop observer if context is invalid
//                 if (typeof statusCheckInterval !== 'undefined') clearInterval(statusCheckInterval); // Stop interval
//                 return; // Stop further processing in this callback
//             }
//             // --- END ADDED CHECK ---

//             const wasActive = isFocusSessionActive;
//             isFocusSessionActive = data && data.timerState === "running"; // Check if data exists

//             if (isFocusSessionActive !== wasActive) {
//                 if (isFocusSessionActive) {
//                     console.log("Focus Friend: Timer active, starting preview blocking.");
//                     stopHoverPreviews();
//                     startObserver();
//                 } else {
//                     console.log("Focus Friend: Timer inactive, stopping preview blocking.");
//                     stopObserver();
//                 }
//             } else if (isFocusSessionActive) {
//                 stopHoverPreviews();
//             }
//         });
//     } catch (e) {
//         console.error("Focus Friend: Exception during storage access:", e);
//         isFocusSessionActive = false;
//         // Also stop observer and interval on general exception
//         stopObserver();
//         if (typeof statusCheckInterval !== 'undefined') clearInterval(statusCheckInterval);
//     }
// }

// // Function to find and stop ONLY MUTED video elements (likely previews)
// function stopHoverPreviews() {
//     if (!isFocusSessionActive) return;
//     try {
//         const videos = document.querySelectorAll('video');
//         videos.forEach(video => {
//             if (video.muted && !video.paused) {
//                 video.pause();
//                 // console.log("Focus Friend: Paused a muted (likely preview) video element.");
//             }
//         });
//     } catch (e) {
//         console.error("Focus Friend: Error stopping previews:", e);
//     }
// }

// // Function to start observing for page changes
// function startObserver() {
//     if (observer) return;
//     try {
//         observer = new MutationObserver((mutations) => {
//             // Use rAF only if window object is available
//             if (typeof window !== 'undefined' && window.requestAnimationFrame) {
//                  window.requestAnimationFrame(stopHoverPreviews);
//             } else {
//                  stopHoverPreviews(); // Fallback if rAF not available
//             }
//         });
//         observer.observe(document.body, {
//             childList: true,
//             subtree: true
//         });
//     } catch (e) {
//         console.error("Focus Friend: Failed to start MutationObserver:", e);
//     }
// }

// // Function to stop observing
// function stopObserver() {
//     if (observer) {
//         try {
//             observer.disconnect();
//         } catch (e) {
//             console.error("Focus Friend: Error disconnecting observer:", e);
//         } finally {
//              observer = null;
//         }
//     }
// }

// // --- Main Execution ---
// // Initial check wrapped in try-catch
// try {
//     checkTimerStatus();
// } catch (e) {
//     console.error("Focus Friend: Initial check failed:", e);
// }


// // Listen for changes in storage
// try {
//     if (chrome && chrome.storage && chrome.storage.onChanged) {
//         chrome.storage.onChanged.addListener((changes, namespace) => {
//             // Check if runtime is still available before proceeding
//             if (!chrome || !chrome.runtime) return;

//             if (namespace === 'local' && changes.timerState) {
//                 console.log("Focus Friend: Timer state changed in storage, re-checking status.");
//                 checkTimerStatus();
//             }
//         });
//     }
// } catch (e) {
//      console.error("Focus Friend: Failed to add storage listener:", e);
// }


// // Periodic check interval
// let statusCheckInterval;
// try {
//     statusCheckInterval = setInterval(checkTimerStatus, 5000);
// } catch (e) {
//      console.error("Focus Friend: Failed to set interval:", e);
// }

// // We removed the unload listener as it's deprecated and caused warnings.
// // Cleanup will happen automatically when the tab/script context is destroyed.


// // ------------------------------
// // Focus Friend: YouTube Content Script
// // ------------------------------
// console.log("Focus Friend content script loaded on YouTube!");

// // --- 1. TIMER & PREVIEW BLOCKING LOGIC ---
// let isFocusSessionActive = false;
// let observer = null;

// // Check timer state from storage
// function checkTimerStatus() {
//   try {
//     if (!chrome?.runtime?.id || !chrome.storage?.local) {
//       console.log("Focus Friend: Extension context invalidated.");
//       if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//       return;
//     }

//     chrome.storage.local.get("timerState", (data) => {
//       if (chrome.runtime.lastError) {
//         isFocusSessionActive = false;
//         stopObserver();
//         if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//         return;
//       }

//       const wasActive = isFocusSessionActive;
//       isFocusSessionActive = data && data.timerState === "running";

//       if (isFocusSessionActive !== wasActive) {
//         if (isFocusSessionActive) {
//           console.log("Focus Friend: Timer active → starting blocking logic.");
//           stopHoverPreviews();
//           startObserver();
//         } else {
//           console.log("Focus Friend: Timer inactive → stopping blocking logic.");
//           stopObserver();
//         }
//       } else if (isFocusSessionActive) {
//         stopHoverPreviews();
//       }
//     });
//   } catch (e) {
//     console.error("Focus Friend: Exception during timer check:", e);
//     isFocusSessionActive = false;
//     stopObserver();
//     if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//   }
// }

// // Stop YouTube hover previews (muted videos)
// function stopHoverPreviews() {
//   if (!isFocusSessionActive) return;
//   try {
//     const videos = document.querySelectorAll("video");
//     videos.forEach((video) => {
//       if (video.muted && !video.paused) video.pause();
//     });
//   } catch (e) {
//     console.error("Focus Friend: Error stopping previews:", e);
//   }
// }

// // Watch for DOM changes to catch new preview videos
// function startObserver() {
//   if (observer) return;
//   try {
//     observer = new MutationObserver(() => {
//       if (typeof window !== "undefined" && window.requestAnimationFrame)
//         window.requestAnimationFrame(stopHoverPreviews);
//       else stopHoverPreviews();
//     });
//     observer.observe(document.body, { childList: true, subtree: true });
//   } catch (e) {
//     console.error("Focus Friend: Failed to start MutationObserver:", e);
//   }
// }

// function stopObserver() {
//   if (observer) {
//     try {
//       observer.disconnect();
//     } catch (e) {
//       console.error("Focus Friend: Error disconnecting observer:", e);
//     } finally {
//       observer = null;
//     }
//   }
// }

// // Initial check
// try {
//   checkTimerStatus();
// } catch (e) {
//   console.error("Focus Friend: Initial check failed:", e);
// }

// // Listen for timer changes
// try {
//   chrome.storage.onChanged.addListener((changes, namespace) => {
//     if (namespace === "local" && changes.timerState) {
//       console.log("Focus Friend: Timer state changed → re-checking status.");
//       checkTimerStatus();
//     }
//   });
// } catch (e) {
//   console.error("Focus Friend: Failed to add storage listener:", e);
// }

// // Recheck every 5 seconds
// let statusCheckInterval;
// try {
//   statusCheckInterval = setInterval(checkTimerStatus, 5000);
// } catch (e) {
//   console.error("Focus Friend: Failed to set interval:", e);
// }

// // ------------------------------
// // --- 2. YOUTUBE QUEUE DETECTION FIX ---
// // ------------------------------
// console.log("Focus Friend: YouTube video watcher active!");

// // Helper to send video URL to background
// function notifyBackgroundOfVideoChange() {
//   const currentUrl = window.location.href;
//   if (!currentUrl.includes("youtube.com/watch")) return;
//   chrome.runtime.sendMessage(
//     { command: "checkYouTubeUrl", url: currentUrl },
//     (response) => {
//       if (chrome.runtime.lastError) return;
//       if (response?.status) {
//         console.log("Focus Friend: Background check →", response.status);
//       }
//     }
//   );
// }

// // Detect internal navigation (SPA events)
// window.addEventListener("yt-navigate-finish", () => {
//   console.log("Focus Friend: yt-navigate-finish fired.");
//   notifyBackgroundOfVideoChange();
// });

// window.addEventListener("yt-page-data-updated", () => {
//   console.log("Focus Friend: yt-page-data-updated fired.");
//   notifyBackgroundOfVideoChange();
// });

// // Fallback observer for silent queue changes
// const playerObserver = new MutationObserver(() => {
//   if (location.href.includes("watch?v=")) {
//     notifyBackgroundOfVideoChange();
//   }
// });
// playerObserver.observe(document.body, { childList: true, subtree: true });

// // ------------------------------
// // --- 3. DISABLE QUEUE FEATURE UI ---
// // ------------------------------
// function disableQueueUI() {
//   const style = document.createElement("style");
//   style.innerHTML = `
//     #queue, ytd-playlist-panel-renderer, ytd-miniplayer, ytd-queue, 
//     ytd-add-to-playlist-renderer[is-queue] {
//       display: none !important;
//     }
//     ytd-menu-service-item-renderer:has(yt-formatted-string:contains("Queue")),
//     ytd-menu-service-item-renderer:has(yt-formatted-string:contains("queue")) {
//       display: none !important;
//     }
//   `;
//   document.head.appendChild(style);
// }
// disableQueueUI();

// console.log("Focus Friend: Queue protection initialized.");
// chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
//     if (message.type === "CHECK_VIDEO") {
//       const videoId = new URLSearchParams(window.location.search).get("v");
//       const channelName = document.querySelector('#text-container yt-formatted-string')?.innerText || '';
  
//       // Fetch allowed list from storage
//       chrome.storage.local.get(["allowedChannels", "allowedKeywords"], (data) => {
//         const allowedChannels = data.allowedChannels || [];
//         const allowedKeywords = data.allowedKeywords || [];
  
//         const isAllowed =
//           allowedChannels.some(ch => channelName.toLowerCase().includes(ch.toLowerCase())) ||
//           allowedKeywords.some(kw => document.title.toLowerCase().includes(kw.toLowerCase()));
  
//         if (!isAllowed) {
//           const video = document.querySelector('video');
//           if (video) {
//             video.pause();
//             alert("🚫 Focus Friend: This video is not allowed during your focus session!");
//           }
//         }
//       });
//     }
//   });
  








// // ------------------------------
// // Focus Friend: YouTube Content Script
// // ------------------------------
// console.log("🎯 Focus Friend content script loaded on YouTube!");

// // ------------------------------
// // 1. TIMER & PREVIEW BLOCKING LOGIC
// // ------------------------------
// let isFocusSessionActive = false;
// let observer = null;

// // Check timer state from storage
// function checkTimerStatus() {
//   try {
//     if (!chrome?.runtime?.id || !chrome.storage?.local) {
//       console.log("Focus Friend: Extension context invalidated.");
//       if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//       return;
//     }

//     chrome.storage.local.get("timerState", (data) => {
//       if (chrome.runtime.lastError) {
//         isFocusSessionActive = false;
//         stopObserver();
//         if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//         return;
//       }

//       const wasActive = isFocusSessionActive;
//       isFocusSessionActive = data && data.timerState === "running";

//       if (isFocusSessionActive !== wasActive) {
//         if (isFocusSessionActive) {
//           console.log("Focus Friend: Timer active → starting blocking logic.");
//           stopHoverPreviews();
//           startObserver();
//         } else {
//           console.log("Focus Friend: Timer inactive → stopping blocking logic.");
//           stopObserver();
//           removeBlockOverlay();
//         }
//       } else if (isFocusSessionActive) {
//         stopHoverPreviews();
//       }
//     });
//   } catch (e) {
//     console.error("Focus Friend: Exception during timer check:", e);
//     isFocusSessionActive = false;
//     stopObserver();
//     if (typeof statusCheckInterval !== "undefined") clearInterval(statusCheckInterval);
//   }
// }

// // Stop YouTube hover previews (muted videos)
// function stopHoverPreviews() {
//   if (!isFocusSessionActive) return;
//   try {
//     const videos = document.querySelectorAll("video");
//     videos.forEach((video) => {
//       if (video.muted && !video.paused) video.pause();
//     });
//   } catch (e) {
//     console.error("Focus Friend: Error stopping previews:", e);
//   }
// }

// // Watch for DOM changes to catch new preview videos
// function startObserver() {
//   if (observer) return;
//   try {
//     observer = new MutationObserver(() => {
//       if (typeof window !== "undefined" && window.requestAnimationFrame)
//         window.requestAnimationFrame(stopHoverPreviews);
//       else stopHoverPreviews();

//       if (isFocusSessionActive) detectMainPlayerVideo();
//     });
//     observer.observe(document.body, { childList: true, subtree: true });
//   } catch (e) {
//     console.error("Focus Friend: Failed to start MutationObserver:", e);
//   }
// }

// function stopObserver() {
//   if (observer) {
//     try {
//       observer.disconnect();
//     } catch (e) {
//       console.error("Focus Friend: Error disconnecting observer:", e);
//     } finally {
//       observer = null;
//     }
//   }
// }

// // Initial check
// try {
//   checkTimerStatus();
// } catch (e) {
//   console.error("Focus Friend: Initial check failed:", e);
// }

// // Listen for timer changes
// try {
//   chrome.storage.onChanged.addListener((changes, namespace) => {
//     if (namespace === "local" && changes.timerState) {
//       console.log("Focus Friend: Timer state changed → re-checking status.");
//       checkTimerStatus();
//     }
//   });
// } catch (e) {
//   console.error("Focus Friend: Failed to add storage listener:", e);
// }

// // Recheck every 5 seconds
// let statusCheckInterval;
// try {
//   statusCheckInterval = setInterval(checkTimerStatus, 5000);
// } catch (e) {
//   console.error("Focus Friend: Failed to set interval:", e);
// }

// // ------------------------------
// // 2. YOUTUBE QUEUE DETECTION FIX
// // ------------------------------
// console.log("Focus Friend: YouTube video watcher active!");

// function notifyBackgroundOfVideoChange() {
//   const currentUrl = window.location.href;
//   if (!currentUrl.includes("youtube.com/watch")) return;
//   chrome.runtime.sendMessage({ command: "checkYouTubeUrl", url: currentUrl }, (response) => {
//     if (chrome.runtime.lastError) return;
//     if (response?.status) {
//       console.log("Focus Friend: Background check →", response.status);
//     }
//   });

//   if (isFocusSessionActive) detectMainPlayerVideo();
// }

// // Detect internal navigation (SPA events)
// window.addEventListener("yt-navigate-finish", () => {
//   console.log("Focus Friend: yt-navigate-finish fired.");
//   notifyBackgroundOfVideoChange();
// });
// window.addEventListener("yt-page-data-updated", () => {
//   console.log("Focus Friend: yt-page-data-updated fired.");
//   notifyBackgroundOfVideoChange();
// });

// // Fallback observer
// const playerObserver = new MutationObserver(() => {
//   if (location.href.includes("watch?v=")) {
//     notifyBackgroundOfVideoChange();
//   }
// });
// playerObserver.observe(document.body, { childList: true, subtree: true });

// // ------------------------------
// // 3. DISABLE QUEUE FEATURE UI
// // ------------------------------
// function disableQueueUI() {
//   const style = document.createElement("style");
//   style.innerHTML = `
//     #queue, ytd-playlist-panel-renderer, ytd-miniplayer, ytd-queue, 
//     ytd-add-to-playlist-renderer[is-queue] {
//       display: none !important;
//     }
//     ytd-menu-service-item-renderer:has(yt-formatted-string:contains("Queue")),
//     ytd-menu-service-item-renderer:has(yt-formatted-string:contains("queue")) {
//       display: none !important;
//     }
//   `;
//   document.head.appendChild(style);
// }
// disableQueueUI();

// console.log("Focus Friend: Queue protection initialized.");

// // ------------------------------
// // 4. ADVANCED VIDEO BLOCKING OVERLAY
// // ------------------------------
// function detectMainPlayerVideo() {
//   const video = document.querySelector('video');
//   if (!isFocusSessionActive || !video || video.paused) return;

//   const title = document.title.toLowerCase();
//   const channelName =
//     document.querySelector('#text-container yt-formatted-string')?.innerText?.toLowerCase() || "";

//   chrome.storage.local.get(["allowedChannels", "allowedKeywords"], (data) => {
//     const allowedChannels = data.allowedChannels || [];
//     const allowedKeywords = data.allowedKeywords || [];

//     const isAllowed =
//       allowedChannels.some((ch) => channelName.includes(ch.toLowerCase())) ||
//       allowedKeywords.some((kw) => title.includes(kw.toLowerCase()));

//     if (!isAllowed) {
//       console.log("🚫 Focus Friend: Blocking disallowed video:", title);
//       video.pause();
//       showBlockOverlay(title, channelName);
//     } else {
//       removeBlockOverlay();
//       console.log("✅ Focus Friend: Allowed video playing:", title);
//     }
//   });
// }

// function showBlockOverlay(title, channel) {
//   if (document.getElementById("focus-block-overlay")) return;

//   const overlay = document.createElement("div");
//   overlay.id = "focus-block-overlay";
//   overlay.style.cssText = `
//     position: fixed;
//     top: 0; left: 0;
//     width: 100vw; height: 100vh;
//     background: rgba(0,0,0,0.92);
//     color: white;
//     font-size: 22px;
//     display: flex;
//     flex-direction: column;
//     justify-content: center;
//     align-items: center;
//     z-index: 9999999;
//     text-align: center;
//   `;
//   overlay.innerHTML = `
//     <div>🚫 <b>Focus Friend</b> blocked this video</div>
//     <div style="margin-top: 10px; font-size: 16px;">"${title}" from ${channel}</div>
//     <button style="
//       margin-top: 20px;
//       padding: 10px 20px;
//       border: none;
//       border-radius: 6px;
//       background: #6a0dad;
//       color: white;
//       cursor: pointer;
//       font-size: 16px;
//     ">
//       Go Back
//     </button>
//   `;

//   overlay.querySelector("button").onclick = () => {
//     overlay.remove();
//     window.history.back();
//   };

//   document.body.appendChild(overlay);
// }

// function removeBlockOverlay() {
//   const overlay = document.getElementById("focus-block-overlay");
//   if (overlay) overlay.remove();
// }


// ------------------------------
// Focus Friend: YouTube Blocker (Fixed)
// ------------------------------
console.log("🎯 Focus Friend content script loaded on YouTube!");

// ------------------------------
// STATE
// ------------------------------
let isFocusSessionActive = false;
let observer = null;
let lastBlockedVideoId = null; // prevents double back
let statusCheckInterval = null;
let blockInProgress = false;


// ------------------------------
// 1. TIMER & PREVIEW BLOCKING LOGIC
// ------------------------------
function checkTimerStatus() {
  try {
    chrome.storage.local.get("timerState", (data) => {
      const wasActive = isFocusSessionActive;
      isFocusSessionActive = data && data.timerState === "running";

      if (isFocusSessionActive !== wasActive) {
        if (isFocusSessionActive) {
          console.log("Focus Friend: Timer active → starting blocking logic.");
          stopHoverPreviews();
          startObserver();
        } else {
          console.log("Focus Friend: Timer inactive → stopping blocking logic.");
          stopObserver();
          removeBlockOverlay();
        }
      } else if (isFocusSessionActive) {
        stopHoverPreviews();
      }
    });
  } catch (e) {
    console.error("Focus Friend: Exception during timer check:", e);
    isFocusSessionActive = false;
    stopObserver();
    removeBlockOverlay();
  }
}

// Stop YouTube hover previews (muted videos)
function stopHoverPreviews() {
  if (!isFocusSessionActive) return;
  try {
    const videos = document.querySelectorAll("video");
    videos.forEach((video) => {
      if (video.muted && !video.paused) video.pause();
    });
  } catch (e) {
    console.error("Focus Friend: Error stopping previews:", e);
  }
}

function getVideoInfo() {
  const url = window.location.href;
  let videoId = null;
  let title = document.title || "";
  let channelName = "";

  if (url.includes("youtube.com/watch")) {
      const u = new URL(url);
      videoId = u.searchParams.get("v");
      const channelEl = document.querySelector("#text-container yt-formatted-string") 
                     || document.querySelector("ytd-channel-name a");
      channelName = channelEl?.innerText || "";
  } else if (url.includes("youtube.com/shorts/")) {
      const parts = new URL(url).pathname.split("/");
      videoId = parts[parts.length - 1];
      const channelEl = document.querySelector("ytd-channel-name a") 
                     || document.querySelector("#text-container yt-formatted-string");
      channelName = channelEl?.innerText || "";
      title = document.querySelector("h1.title yt-formatted-string")?.innerText || document.title;
  }
  return { videoId, title: title.toLowerCase(), channelName: channelName.toLowerCase() };
}

// Watch for DOM changes to catch new preview videos
function startObserver() {
  if (observer) return;
  try {
    observer = new MutationObserver(() => {
      if (typeof window !== "undefined" && window.requestAnimationFrame)
        window.requestAnimationFrame(stopHoverPreviews);
      else stopHoverPreviews();

      if (isFocusSessionActive) detectMainPlayerVideo();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  } catch (e) {
    console.error("Focus Friend: Failed to start MutationObserver:", e);
  }
}

function stopObserver() {
  if (observer) {
    try {
      observer.disconnect();
    } catch (e) {
      console.error("Focus Friend: Error disconnecting observer:", e);
    } finally {
      observer = null;
    }
  }
}

// Initial check
checkTimerStatus();

// Listen for timer changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local" && changes.timerState) {
    console.log("Focus Friend: Timer state changed → re-checking status.");
    checkTimerStatus();
  }
});

// Recheck every 5 seconds
statusCheckInterval = setInterval(checkTimerStatus, 5000);

// ------------------------------
// 2. DISABLE QUEUE FEATURE UI
// ------------------------------
function disableQueueUI() {
  const style = document.createElement("style");
  style.innerHTML = `
    #queue, ytd-playlist-panel-renderer, ytd-miniplayer, ytd-queue, 
    ytd-add-to-playlist-renderer[is-queue] {
      display: none !important;
    }
    ytd-menu-service-item-renderer:has(yt-formatted-string:contains("Queue")),
    ytd-menu-service-item-renderer:has(yt-formatted-string:contains("queue")) {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}
disableQueueUI();

// ------------------------------
// 3. VIDEO BLOCKING OVERLAY
// ------------------------------
function detectMainPlayerVideo() {
  if (!isFocusSessionActive) return;
  const video = document.querySelector("video");
  if (!video || video.paused) return;

  const { videoId, title, channelName } = getVideoInfo();
  if (!videoId) return;

  chrome.storage.local.get(["allowedChannels", "allowedKeywords"], (data) => {
      const allowedChannels = (data.allowedChannels || []).map(c => c.toLowerCase());
      const allowedKeywords = (data.allowedKeywords || []).map(k => k.toLowerCase());

      const isAllowed =
          allowedChannels.some(ch => channelName.includes(ch)) ||
          allowedKeywords.some(kw => title.includes(kw));

      if (!isAllowed) {
          if (blockInProgress) return;
          blockInProgress = true;
          video.pause();
          showBlockOverlay(title, channelName, () => {
              blockInProgress = false;
          });
      } else {
          removeBlockOverlay();
      }
  });
}


function showBlockOverlay(title, channel) {
  if (document.getElementById("focus-block-overlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "focus-block-overlay";
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    width: 100vw; height: 100vh;
    background: rgba(0,0,0,0.92);
    color: white;
    font-size: 22px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 9999999;
    text-align: center;
  `;
  overlay.innerHTML = `
    <div>🚫 <b>Focus Friend</b> blocked this video</div>
    <div style="margin-top: 10px; font-size: 16px;">"${title}" from ${channel}</div>
    <button style="
      margin-top: 20px;
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      background: #6a0dad;
      color: white;
      cursor: pointer;
      font-size: 16px;
    ">
      Go Back
    </button>
  `;

  overlay.querySelector("button").onclick = (e) => {
    e.target.disabled = true; // prevent double click
    overlay.remove();
    window.history.back();
  };

  document.body.appendChild(overlay);
}

function removeBlockOverlay() {
  const overlay = document.getElementById("focus-block-overlay");
  if (overlay) overlay.remove();
}

// ------------------------------
// 4. SPA NAVIGATION DETECTION
// ------------------------------
function notifyBackgroundOfVideoChange() {
  const currentUrl = window.location.href;
  // if (!currentUrl.includes("youtube.com/watch")) return;
  if (!currentUrl.includes("youtube.com/watch") && !currentUrl.includes("youtube.com/shorts")) return;
  chrome.runtime.sendMessage({ command: "checkYouTubeUrl", url: currentUrl }, (response) => {
    if (chrome.runtime.lastError) return;
  });

  if (isFocusSessionActive) detectMainPlayerVideo();
}

window.addEventListener("yt-navigate-finish", () => {
  console.log("Focus Friend: yt-navigate-finish fired.");
  notifyBackgroundOfVideoChange();
});

window.addEventListener("yt-page-data-updated", () => {
  console.log("Focus Friend: yt-page-data-updated fired.");
  notifyBackgroundOfVideoChange();
});

// Fallback MutationObserver
const playerObserver = new MutationObserver(() => {
  if (location.href.includes("watch?v=")) {
    notifyBackgroundOfVideoChange();
  }
});
playerObserver.observe(document.body, { childList: true, subtree: true });

console.log("Focus Friend: YouTube blocker initialized (fixed).");
