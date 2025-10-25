// document.addEventListener('DOMContentLoaded', () => {
//   // --- Get ALL elements ---
//   const defaultRedirect = document.getElementById('defaultRedirect');
//   const customRedirect = document.getElementById('customRedirect');
//   const redirectUrl = document.getElementById('redirectUrl');

//   // --- 1. Load ALL saved settings on page load ---
//   function loadSettings() {
//     // Load Redirect Settings
//     chrome.storage.local.get(['redirectMode', 'redirectUrl'], (data) => {
//       if (data.redirectMode === 'custom') {
//         customRedirect.checked = true;
//         redirectUrl.value = data.redirectUrl || '';
//         redirectUrl.disabled = false;
//       } else {
//         defaultRedirect.checked = true;
//         redirectUrl.value = '';
//         redirectUrl.disabled = true;
//       }
//     });

//     // Load all two lists
//     loadList('blockedSites', 'blockList', renderItem);
//     loadList('allowedKeywords', 'keywordList', renderItem);
//   }

//   // --- 2. Save Redirect Settings ---
//   function saveRedirectSettings() {
//     let mode = defaultRedirect.checked ? 'default' : 'custom';
//     let url = redirectUrl.value;
    
//     if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
//       url = 'https://' + url;
//     }
    
//     chrome.storage.local.set({
//       redirectMode: mode,
//       redirectUrl: url
//     });
//   }

//   // --- 3. Reusable List Functions ---
  
//   function loadList(storageKey, listElementId, renderFunc) {
//     const listElement = document.getElementById(listElementId);
//     chrome.storage.local.get(storageKey, (data) => {
//       listElement.innerHTML = ''; 
//       const items = data[storageKey] || [];
//       items.forEach(item => {
//         renderFunc(item, listElement, storageKey);
//       });
//     });
//   }

//   function renderItem(item, listElement, storageKey) {
//     const li = document.createElement('li');
//     const itemText = document.createElement('span');
//     itemText.textContent = item;
//     li.appendChild(itemText);
//     const removeBtn = document.createElement('button');
//     removeBtn.textContent = 'Remove';
//     removeBtn.className = 'removeBtn';
//     removeBtn.addEventListener('click', () => {
//       removeItem(item, li, storageKey);
//     });
//     li.appendChild(removeBtn);
//     listElement.appendChild(li);
//   }

//   function addItem(inputElementId, storageKey, listElementId) {
//     const inputElement = document.getElementById(inputElementId);
    
//     const item = inputElement.value.trim().toLowerCase()
//       .replace('https://', '')
//       .replace('http://', '')
//       .replace('www.', '');

//     if (item === "") return;

//     chrome.storage.local.get(storageKey, (data) => {
//       const items = data[storageKey] || [];
      
//       if (!items.includes(item)) {
//         items.push(item);
//         chrome.storage.local.set({ [storageKey]: items }, () => {
//           const listElement = document.getElementById(listElementId);
//           renderItem(item, listElement, storageKey); 
//           inputElement.value = ''; 
//         });
//       }
//     });
//   }

//   function removeItem(item, liElement, storageKey) {
//     chrome.storage.local.get(storageKey, (data) => {
//       let items = data[storageKey] || [];
//       items = items.filter(i => i !== item);
//       chrome.storage.local.set({ [storageKey]: items }, () => {
//         liElement.remove(); 
//       });
//     });
//   }

//   // --- 4. Add ALL event listeners ---
  
//   // Redirect listeners
//   defaultRedirect.addEventListener('change', () => {
//     redirectUrl.disabled = true;
//     saveRedirectSettings();
//   });
//   customRedirect.addEventListener('change', () => {
//     redirectUrl.disabled = false;
//     redirectUrl.focus();
//     saveRedirectSettings();
//   });
//   redirectUrl.addEventListener('input', saveRedirectSettings);

//   // --- List Listeners ---
//   // Block List
//   document.getElementById('addSiteBtn').addEventListener('click', () => {
//     addItem('siteInput', 'blockedSites', 'blockList');
//   });
//   document.getElementById('siteInput').addEventListener('keypress', (e) => {
//     if (e.key === 'Enter') addItem('siteInput', 'blockedSites', 'blockList');
//   });

//   // Allowed Keywords
//   document.getElementById('addKeywordBtn').addEventListener('click', () => {
//     addItem('keywordInput', 'allowedKeywords', 'keywordList');
//   });
//   document.getElementById('keywordInput').addEventListener('keypress', (e) => {
//     if (e.key === 'Enter') addItem('keywordInput', 'allowedKeywords', 'keywordList');
//   });

//   // --- Load all settings when the page opens ---
//   loadSettings();
// });











// document.addEventListener('DOMContentLoaded', () => {
//   // --- Get ALL elements ---
//   const defaultRedirect = document.getElementById('defaultRedirect');
//   const customRedirect = document.getElementById('customRedirect');
//   const redirectUrl = document.getElementById('redirectUrl');

//   // --- 1. Load ALL saved settings on page load ---
//   function loadSettings() {
//     // Load Redirect Settings
//     chrome.storage.local.get(['redirectMode', 'redirectUrl'], (data) => {
//       if (data.redirectMode === 'custom') {
//         customRedirect.checked = true;
//         redirectUrl.value = data.redirectUrl || '';
//         redirectUrl.disabled = false;
//       } else {
//         defaultRedirect.checked = true;
//         redirectUrl.value = '';
//         redirectUrl.disabled = true;
//       }
//     });

//     // Load all three lists
//     loadList('blockedSites', 'blockList', renderItem);
//     loadList('allowedKeywords', 'keywordList', renderItem);
//     loadList('allowedUrls', 'urlList', renderItem);
//   }

//   // --- 2. Save Redirect Settings ---
//   function saveRedirectSettings() {
//     let mode = defaultRedirect.checked ? 'default' : 'custom';
//     let url = redirectUrl.value;
    
//     if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
//       url = 'https://' + url;
//     }
    
//     chrome.storage.local.set({
//       redirectMode: mode,
//       redirectUrl: url
//     });
//   }

//   // --- 3. Reusable List Functions ---
  
//   function loadList(storageKey, listElementId, renderFunc) {
//     const listElement = document.getElementById(listElementId);
//     chrome.storage.local.get(storageKey, (data) => {
//       listElement.innerHTML = ''; 
//       const items = data[storageKey] || [];
//       items.forEach(item => {
//         renderFunc(item, listElement, storageKey);
//       });
//     });
//   }

//   function renderItem(item, listElement, storageKey) {
//     const li = document.createElement('li');
//     const itemText = document.createElement('span');
//     itemText.textContent = item;
//     li.appendChild(itemText);
//     const removeBtn = document.createElement('button');
//     removeBtn.textContent = 'Remove';
//     removeBtn.className = 'removeBtn';
//     removeBtn.addEventListener('click', () => {
//       removeItem(item, li, storageKey);
//     });
//     li.appendChild(removeBtn);
//     listElement.appendChild(li);
//   }

//   // THIS IS THE VERSION WITH THE URL-CLEANING FIX
//   function addItem(inputElementId, storageKey, listElementId) {
//     const inputElement = document.getElementById(inputElementId);
    
//     // Clean all inputs before saving
//     const item = inputElement.value.trim().toLowerCase()
//       .replace('https://', '')
//       .replace('http://', '')
//       .replace('www.', '');

//     if (item === "") return;

//     chrome.storage.local.get(storageKey, (data) => {
//       const items = data[storageKey] || [];
      
//       if (!items.includes(item)) {
//         items.push(item);
//         chrome.storage.local.set({ [storageKey]: items }, () => {
//           const listElement = document.getElementById(listElementId);
//           renderItem(item, listElement, storageKey); 
//           inputElement.value = ''; 
//         });
//       }
//     });
//   }

//   function removeItem(item, liElement, storageKey) {
//     chrome.storage.local.get(storageKey, (data) => {
//       let items = data[storageKey] || [];
//       items = items.filter(i => i !== item);
//       chrome.storage.local.set({ [storageKey]: items }, () => {
//         liElement.remove(); 
//       });
//     });
//   }

//   // --- 4. Add ALL event listeners ---
  
//   // Redirect listeners
//   defaultRedirect.addEventListener('change', () => {
//     redirectUrl.disabled = true;
//     saveRedirectSettings();
//   });
//   customRedirect.addEventListener('change', () => {
//     redirectUrl.disabled = false;
//     redirectUrl.focus();
//     saveRedirectSettings();
//   });
//   redirectUrl.addEventListener('input', saveRedirectSettings);

//   // --- List Listeners ---
//   document.getElementById('addSiteBtn').addEventListener('click', () => {
//     addItem('siteInput', 'blockedSites', 'blockList');
//   });
//   document.getElementById('siteInput').addEventListener('keypress', (e) => {
//     if (e.key === 'Enter') addItem('siteInput', 'blockedSites', 'blockList');
//   });
//   document.getElementById('addKeywordBtn').addEventListener('click', () => {
//     addItem('keywordInput', 'allowedKeywords', 'keywordList');
//   });
//   document.getElementById('keywordInput').addEventListener('keypress', (e) => {
//     if (e.key === 'Enter') addItem('keywordInput', 'allowedKeywords', 'keywordList');
//   });
//   document.getElementById('addUrlBtn').addEventListener('click', () => {
//     addItem('urlInput', 'allowedUrls', 'urlList');
//   });
//   document.getElementById('urlInput').addEventListener('keypress', (e) => {
//     if (e.key === 'Enter') addItem('urlInput', 'allowedUrls', 'urlList');
//   });

//   // --- Load all settings when the page opens ---
//   loadSettings();
// });


document.addEventListener('DOMContentLoaded', () => {
  // --- Get ALL elements ---
  const defaultRedirect = document.getElementById('defaultRedirect');
  const customRedirect = document.getElementById('customRedirect');
  const redirectUrl = document.getElementById('redirectUrl');
  const strictModeToggle = document.getElementById('strictModeToggle'); // NEW

  // --- 1. Load ALL saved settings on page load ---
  function loadSettings() {
    // Load Redirect Settings
    chrome.storage.local.get(['redirectMode', 'redirectUrl', 'strictMode'], (data) => { // Added strictMode
      // Redirect part
      if (data.redirectMode === 'custom') {
        customRedirect.checked = true;
        redirectUrl.value = data.redirectUrl || '';
        redirectUrl.disabled = false;
      } else {
        defaultRedirect.checked = true;
        redirectUrl.value = '';
        redirectUrl.disabled = true;
      }
      // NEW: Strict Mode part
      strictModeToggle.checked = !!data.strictMode; // Set checkbox based on stored value (true/false)
    });

    // Load all three lists
    loadList('blockedSites', 'blockList', renderItem);
    loadList('allowedKeywords', 'keywordList', renderItem);
    loadList('allowedUrls', 'urlList', renderItem);
  }

  // --- 2. Save Redirect Settings ---
  function saveRedirectSettings() {
    let mode = defaultRedirect.checked ? 'default' : 'custom';
    let url = redirectUrl.value;

    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }

    chrome.storage.local.set({
      redirectMode: mode,
      redirectUrl: url
    });
  }

  // --- NEW: Save Strict Mode Setting ---
  function saveStrictModeSetting() {
      const isStrict = strictModeToggle.checked;
      chrome.storage.local.set({ strictMode: isStrict });
  }

  // --- Reusable List Functions (No Changes Here) ---
  function loadList(storageKey, listElementId, renderFunc) {
    const listElement = document.getElementById(listElementId);
    chrome.storage.local.get(storageKey, (data) => {
      listElement.innerHTML = '';
      const items = data[storageKey] || [];
      items.forEach(item => {
        renderFunc(item, listElement, storageKey);
      });
    });
  }
  function renderItem(item, listElement, storageKey) {
    const li = document.createElement('li');
    const itemText = document.createElement('span');
    itemText.textContent = item;
    li.appendChild(itemText);
    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'removeBtn';
    removeBtn.addEventListener('click', () => {
      removeItem(item, li, storageKey);
    });
    li.appendChild(removeBtn);
    listElement.appendChild(li);
  }
  function addItem(inputElementId, storageKey, listElementId) {
    const inputElement = document.getElementById(inputElementId);
    const item = inputElement.value.trim().toLowerCase()
      .replace('https://', '')
      .replace('http://', '')
      .replace('www.', '');
    if (item === "") return;
    chrome.storage.local.get(storageKey, (data) => {
      const items = data[storageKey] || [];
      if (!items.includes(item)) {
        items.push(item);
        chrome.storage.local.set({ [storageKey]: items }, () => {
          const listElement = document.getElementById(listElementId);
          renderItem(item, listElement, storageKey);
          inputElement.value = '';
        });
      }
    });
  }
  function removeItem(item, liElement, storageKey) {
    chrome.storage.local.get(storageKey, (data) => {
      let items = data[storageKey] || [];
      items = items.filter(i => i !== item);
      chrome.storage.local.set({ [storageKey]: items }, () => {
        liElement.remove();
      });
    });
  }

  // --- Add ALL event listeners ---

  // Redirect listeners
  defaultRedirect.addEventListener('change', () => {
    redirectUrl.disabled = true;
    saveRedirectSettings();
  });
  customRedirect.addEventListener('change', () => {
    redirectUrl.disabled = false;
    redirectUrl.focus();
    saveRedirectSettings();
  });
  redirectUrl.addEventListener('input', saveRedirectSettings);

  // --- NEW: Strict Mode Listener ---
  strictModeToggle.addEventListener('change', saveStrictModeSetting);

  // List Listeners
  document.getElementById('addSiteBtn').addEventListener('click', () => {
    addItem('siteInput', 'blockedSites', 'blockList');
  });
  document.getElementById('siteInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem('siteInput', 'blockedSites', 'blockList');
  });
  document.getElementById('addKeywordBtn').addEventListener('click', () => {
    addItem('keywordInput', 'allowedKeywords', 'keywordList');
  });
  document.getElementById('keywordInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem('keywordInput', 'allowedKeywords', 'keywordList');
  });
  document.getElementById('addUrlBtn').addEventListener('click', () => {
    addItem('urlInput', 'allowedUrls', 'urlList');
  });
  document.getElementById('urlInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addItem('urlInput', 'allowedUrls', 'urlList');
  });

  // --- Load all settings when the page opens ---
  loadSettings();
});