
// document.addEventListener('DOMContentLoaded', function() {

//   // Get all our elements
//   const timerDisplay = document.getElementById('timerDisplay');
//   const hoursInput = document.getElementById('hoursInput');
//   const minutesInput = document.getElementById('minutesInput');
//   const secondsInput = document.getElementById('secondsInput');
//   const startBtn = document.getElementById('startBtn');
//   const pauseBtn = document.getElementById('pauseBtn');
//   const stopBtn = document.getElementById('stopBtn');
  
//   let visualCountdown; // Holds our setInterval

//   // --- Main Function to Update the UI ---
//   // This function controls what the user sees
//   function updateUI(state, data) {
//     if (state === "running") {
//       // Timer is running
//       startVisualCountdown(data.endTime);
//       startBtn.disabled = true;
//       pauseBtn.disabled = false;
//       stopBtn.disabled = false;
//       pauseBtn.textContent = "Pause";
//       setInputDisabled(true);
//     } else if (state === "paused") {
//       // Timer is paused
//       clearInterval(visualCountdown); // Stop visual timer
//       updateDisplayFromMs(data.timeLeftMs);
//       startBtn.disabled = true;
//       pauseBtn.disabled = false;
//       stopBtn.disabled = false;
//       pauseBtn.textContent = "Resume";
//       setInputDisabled(true);
//     } else { // state === "no_timer"
//       // Timer is stopped
//       clearInterval(visualCountdown); // Stop visual timer
//       updateDisplayFromInputs(); // Show time from inputs
//       startBtn.disabled = false;
//       pauseBtn.disabled = true;
//       stopBtn.disabled = true;
//       pauseBtn.textContent = "Pause";
//       setInputDisabled(false);
//     }
//   }

//   // Helper to disable all 3 inputs
//   function setInputDisabled(disabled) {
//     hoursInput.disabled = disabled;
//     minutesInput.disabled = disabled;
//     secondsInput.disabled = disabled;
//   }

//   // Helper to format MS to H:M:S
//   function updateDisplayFromMs(ms) {
//     let totalSeconds = Math.round(ms / 1000);
//     let h = Math.floor(totalSeconds / 3600);
//     totalSeconds %= 3600;
//     let m = Math.floor(totalSeconds / 60);
//     let s = totalSeconds % 60;
//     // Add leading zeros
//     s = s < 10 ? '0' + s : s;
//     m = m < 10 ? '0' + m : m;
//     timerDisplay.textContent = `${h}:${m}:${s}`;
//   }

//   // Helper to read inputs and format to H:M:S
//   function updateDisplayFromInputs() {
//     let h = parseInt(hoursInput.value) || 0;
//     let m = parseInt(minutesInput.value) || 0;
//     let s = parseInt(secondsInput.value) || 0;
//     s = s < 10 ? '0' + s : s;
//     m = m < 10 ? '0' + m : m;
//     timerDisplay.textContent = `${h}:${m}:${s}`;
//   }

//   // --- Function to start the VISUAL countdown ---
//   function startVisualCountdown(endTime) {
//     clearInterval(visualCountdown); // Clear any old timer
//     visualCountdown = setInterval(() => {
//       const msLeft = endTime - Date.now();
//       if (msLeft <= 0) {
//         clearInterval(visualCountdown);
//         updateUI("no_timer");
//       } else {
//         updateDisplayFromMs(msLeft);
//       }
//     }, 1000); // Update every second
//   }

//   // --- 1. CHECK TIMER STATUS ON LOAD ---
//   chrome.runtime.sendMessage({ command: "getTimerStatus" }, (response) => {
//     console.log("Got status:", response);
//     updateUI(response.state, response);
//   });

//   // --- 2. BUTTON EVENT LISTENERS ---
//   startBtn.addEventListener('click', () => {
//     let h = parseInt(hoursInput.value) || 0;
//     let m = parseInt(minutesInput.value) || 0;
//     let s = parseInt(secondsInput.value) || 0;
    
//     const durationMs = (h * 3600 + m * 60 + s) * 1000;
    
//     if (durationMs > 0) {
//       chrome.runtime.sendMessage(
//         { command: "startBackgroundTimer", durationMs: durationMs }, 
//         (response) => {
//           if (response.status === "timer_started") {
//             updateUI("running", { endTime: response.endTime });
//           }
//         }
//       );
//     }
//   });

//   pauseBtn.addEventListener('click', () => {
//     if (pauseBtn.textContent === "Pause") {
//       chrome.runtime.sendMessage({ command: "pauseTimer" }, (response) => {
//         if (response.status === "timer_paused") {
//           updateUI("paused", { timeLeftMs: response.timeLeftMs });
//         }
//       });
//     } else { // Button says "Resume"
//       chrome.runtime.sendMessage({ command: "resumeTimer" }, (response) => {
//         if (response.status === "timer_resumed") {
//           updateUI("running", { endTime: response.endTime });
//         }
//       });
//     }
//   });

//   stopBtn.addEventListener('click', () => {
//     chrome.runtime.sendMessage({ command: "stopTimer" }, (response) => {
//       if (response.status === "timer_stopped") {
//         updateUI("no_timer");
//       }
//     });
//   });

//   // --- 3. (NEW!) UPDATE DISPLAY WHEN INPUTS CHANGE ---
//   hoursInput.addEventListener('change', updateDisplayFromInputs);
//   minutesInput.addEventListener('change', updateDisplayFromInputs);
//   secondsInput.addEventListener('change', updateDisplayFromInputs);

// });


document.addEventListener('DOMContentLoaded', function() {

  // Get all our elements
  const timerDisplay = document.getElementById('timerDisplay');
  const hoursInput = document.getElementById('hoursInput');
  const minutesInput = document.getElementById('minutesInput');
  const secondsInput = document.getElementById('secondsInput');
  const startBtn = document.getElementById('startBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const stopBtn = document.getElementById('stopBtn');
  const optionsBtn = document.getElementById('optionsBtn'); // <-- NEW
  
  let visualCountdown; // Holds our setInterval

  // --- Main Function to Update the UI ---
  function updateUI(state, data) {
    if (state === "running") {
      startVisualCountdown(data.endTime);
      startBtn.disabled = true;
      pauseBtn.disabled = false;
      stopBtn.disabled = false;
      pauseBtn.textContent = "Pause";
      setInputDisabled(true);
    } else if (state === "paused") {
      clearInterval(visualCountdown); 
      updateDisplayFromMs(data.timeLeftMs);
      startBtn.disabled = true;
      pauseBtn.disabled = false;
      stopBtn.disabled = false;
      pauseBtn.textContent = "Resume";
      setInputDisabled(true);
    } else { // state === "no_timer"
      clearInterval(visualCountdown); 
      updateDisplayFromInputs(); 
      startBtn.disabled = false;
      pauseBtn.disabled = true;
      stopBtn.disabled = true;
      pauseBtn.textContent = "Pause";
      setInputDisabled(false);
    }
  }

  // Helper to disable all 3 inputs
  function setInputDisabled(disabled) {
    hoursInput.disabled = disabled;
    minutesInput.disabled = disabled;
    secondsInput.disabled = disabled;
  }

  // Helper to format MS to H:M:S
  function updateDisplayFromMs(ms) {
    let totalSeconds = Math.round(ms / 1000);
    let h = Math.floor(totalSeconds / 3600);
    totalSeconds %= 3600;
    let m = Math.floor(totalSeconds / 60);
    let s = totalSeconds % 60;
    s = s < 10 ? '0' + s : s;
    m = m < 10 ? '0' + m : m;
    timerDisplay.textContent = `${h}:${m}:${s}`;
  }

  // Helper to read inputs and format to H:M:S
  function updateDisplayFromInputs() {
    let h = parseInt(hoursInput.value) || 0;
    let m = parseInt(minutesInput.value) || 0;
    let s = parseInt(secondsInput.value) || 0;
    s = s < 10 ? '0' + s : s;
    m = m < 10 ? '0' + m : m;
    timerDisplay.textContent = `${h}:${m}:${s}`;
  }

  // --- Function to start the VISUAL countdown ---
  function startVisualCountdown(endTime) {
    clearInterval(visualCountdown); 
    visualCountdown = setInterval(() => {
      const msLeft = endTime - Date.now();
      if (msLeft <= 0) {
        clearInterval(visualCountdown);
        updateUI("no_timer");
      } else {
        updateDisplayFromMs(msLeft);
      }
    }, 1000); 
  }

  // --- 1. CHECK TIMER STATUS ON LOAD ---
  chrome.runtime.sendMessage({ command: "getTimerStatus" }, (response) => {
    console.log("Got status:", response);
    updateUI(response.state, response);
  });

  // --- 2. BUTTON EVENT LISTENERS ---
  startBtn.addEventListener('click', () => {
    let h = parseInt(hoursInput.value) || 0;
    let m = parseInt(minutesInput.value) || 0;
    let s = parseInt(secondsInput.value) || 0;
    const durationMs = (h * 3600 + m * 60 + s) * 1000;
    
    if (durationMs > 0) {
      chrome.runtime.sendMessage(
        { command: "startBackgroundTimer", durationMs: durationMs }, 
        (response) => {
          if (response.status === "timer_started") {
            updateUI("running", { endTime: response.endTime });
          }
        }
      );
    }
  });

  pauseBtn.addEventListener('click', () => {
    if (pauseBtn.textContent === "Pause") {
      chrome.runtime.sendMessage({ command: "pauseTimer" }, (response) => {
        if (response.status === "timer_paused") {
          updateUI("paused", { timeLeftMs: response.timeLeftMs });
        }
      });
    } else { // Button says "Resume"
      chrome.runtime.sendMessage({ command: "resumeTimer" }, (response) => {
        if (response.status === "timer_resumed") {
          updateUI("running", { endTime: response.endTime });
        }
      });
    }
  });

  stopBtn.addEventListener('click', () => {
    chrome.runtime.sendMessage({ command: "stopTimer" }, (response) => {
      if (response.status === "timer_stopped") {
        updateUI("no_timer");
      }
    });
  });

  // --- 3. (NEW!) OPTIONS BUTTON LISTENER ---
  optionsBtn.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  // --- 4. (NEW!) UPDATE DISPLAY WHEN INPUTS CHANGE ---
  hoursInput.addEventListener('change', updateDisplayFromInputs);
  minutesInput.addEventListener('change', updateDisplayFromInputs);
  secondsInput.addEventListener('change', updateDisplayFromInputs);

});