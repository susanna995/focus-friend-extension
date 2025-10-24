document.addEventListener('DOMContentLoaded', () => {
  const addBtn = document.getElementById('addBtn');
  const siteInput = document.getElementById('siteInput');
  const blockList = document.getElementById('blockList');

  // --- 1. Function to display a site in the list ---
  function renderSite(site) {
    const li = document.createElement('li');
    
    const siteText = document.createElement('span');
    siteText.textContent = site;
    li.appendChild(siteText);

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.className = 'removeBtn';
    
    removeBtn.addEventListener('click', () => {
      removeSite(site, li);
    });
    
    li.appendChild(removeBtn);
    blockList.appendChild(li);
  }

  // --- 2. Function to load all saved sites ---
  function loadSites() {
    chrome.storage.local.get('blockedSites', (data) => {
      // Clear the list first
      blockList.innerHTML = ''; 
      
      const sites = data.blockedSites || [];
      sites.forEach(site => {
        renderSite(site);
      });
    });
  }

  // --- 3. Function to ADD a new site ---
  function addSite() {
    const site = siteInput.value.trim();
    if (site === "") return; // Do nothing if input is empty

    chrome.storage.local.get('blockedSites', (data) => {
      const sites = data.blockedSites || [];
      
      // Check if site is already in the list
      if (!sites.includes(site)) {
        sites.push(site);
        chrome.storage.local.set({ 'blockedSites': sites }, () => {
          renderSite(site); // Add to the UI
          siteInput.value = ''; // Clear input box
        });
      }
    });
  }

  // --- 4. Function to REMOVE a site ---
  function removeSite(site, liElement) {
    chrome.storage.local.get('blockedSites', (data) => {
      let sites = data.blockedSites || [];
      
      // Create a new array *without* the site we want to remove
      sites = sites.filter(s => s !== site);
      
      chrome.storage.local.set({ 'blockedSites': sites }, () => {
        liElement.remove(); // Remove from the UI
      });
    });
  }

  // --- 5. Add event listeners ---
  addBtn.addEventListener('click', addSite);
  
  // Also allow pressing "Enter" to add a site
  siteInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      addSite();
    }
  });

  // --- Load all sites when the page opens ---
  loadSites();
});