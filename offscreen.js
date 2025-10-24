// // This script just plays the sound file and that's it.
// new Audio('alarm.mp3').play();

// Create a new audio object
const audio = new Audio('alarm.mp3');

// Play the audio
audio.play();

// Set a timer to stop the audio after 3 seconds
setTimeout(() => {
  audio.pause();
  audio.currentTime = 0; // Reset for next time
  window.close(); // Close this offscreen document to save memory
}, 3000); // 3000ms = 3 seconds