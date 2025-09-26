document.addEventListener('DOMContentLoaded', function() {
    const jobTopicInput = document.getElementById('jobTopic');
    const locationInput = document.getElementById('location');
    const experienceLevelSelect = document.getElementById('experienceLevel');
    const remoteOnlyCheckbox = document.getElementById('remoteOnly');
    const searchBtn = document.getElementById('searchBtn');
    const clearBtn = document.getElementById('clearBtn');
    const status = document.getElementById('status');

    // Load saved search parameters
    loadSavedParameters();

    // Event listeners
    searchBtn.addEventListener('click', handleSearch);
    clearBtn.addEventListener('click', handleClear);
    jobTopicInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    // Auto-save parameters as user types
    jobTopicInput.addEventListener('input', saveParameters);
    locationInput.addEventListener('input', saveParameters);
    experienceLevelSelect.addEventListener('change', saveParameters);
    remoteOnlyCheckbox.addEventListener('change', saveParameters);

    function handleSearch() {
        const jobTopic = jobTopicInput.value.trim();
        
        if (!jobTopic) {
            showStatus('Please enter a job topic or keywords', 'error');
            return;
        }

        const searchParams = {
            jobTopic: jobTopic,
            location: locationInput.value.trim(),
            experienceLevel: experienceLevelSelect.value,
            remoteOnly: remoteOnlyCheckbox.checked
        };

        // Disable search button and show loading state
        searchBtn.disabled = true;
        searchBtn.textContent = 'Searching...';
        showStatus('Initiating job search...', 'info');

        // Check if we're on LinkedIn
        chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
            const currentTab = tabs[0];
            
            if (!currentTab.url.includes('linkedin.com')) {
                // Open LinkedIn in a new tab and perform search
                const linkedinUrl = 'https://www.linkedin.com/jobs/';
                chrome.tabs.create({url: linkedinUrl}, function(newTab) {
                    // Wait for the tab to load and then perform search
                    setTimeout(() => {
                        performSearch(newTab.id, searchParams);
                    }, 3000); // Wait 3 seconds for LinkedIn to load
                });
                showStatus('Opening LinkedIn in new tab...', 'info');
            } else {
                // Perform search on current LinkedIn tab
                performSearch(currentTab.id, searchParams);
            }
        });
    }

    function performSearch(tabId, searchParams) {
        // Send message to content script to perform the search
        chrome.tabs.sendMessage(tabId, {
            action: 'performJobSearch',
            searchParams: searchParams
        }, function(response) {
            // Re-enable search button
            searchBtn.disabled = false;
            searchBtn.textContent = 'Search Jobs';
            
            if (chrome.runtime.lastError) {
                showStatus('Error: Make sure you are on LinkedIn', 'error');
                console.error('Extension error:', chrome.runtime.lastError);
                return;
            }

            if (response && response.success) {
                showStatus(`Search completed! Found jobs for "${searchParams.jobTopic}"`, 'success');
                // Save successful search to history
                saveSearchHistory(searchParams);
                // Close popup after successful search
                setTimeout(() => window.close(), 1500);
            } else {
                showStatus('Search failed. Please try again.', 'error');
            }
        });
    }

    function handleClear() {
        jobTopicInput.value = '';
        locationInput.value = '';
        experienceLevelSelect.value = '';
        remoteOnlyCheckbox.checked = false;
        hideStatus();
        
        // Clear saved parameters
        chrome.storage.local.remove(['searchParams']);
    }

    function showStatus(message, type) {
        status.textContent = message;
        status.className = `status ${type}`;
        status.style.display = 'block';
        
        // Auto-hide success messages
        if (type === 'success') {
            setTimeout(hideStatus, 3000);
        }
    }

    function hideStatus() {
        status.style.display = 'none';
    }

    function saveParameters() {
        const params = {
            jobTopic: jobTopicInput.value,
            location: locationInput.value,
            experienceLevel: experienceLevelSelect.value,
            remoteOnly: remoteOnlyCheckbox.checked
        };
        
        chrome.storage.local.set({searchParams: params});
    }

    function loadSavedParameters() {
        chrome.storage.local.get(['searchParams'], function(result) {
            if (result.searchParams) {
                const params = result.searchParams;
                jobTopicInput.value = params.jobTopic || '';
                locationInput.value = params.location || '';
                experienceLevelSelect.value = params.experienceLevel || '';
                remoteOnlyCheckbox.checked = params.remoteOnly || false;
            }
        });
    }

    function saveSearchHistory(searchParams) {
        chrome.storage.local.get(['searchHistory'], function(result) {
            let history = result.searchHistory || [];
            
            // Add current search to history with timestamp
            const searchEntry = {
                ...searchParams,
                timestamp: new Date().toISOString(),
                id: Date.now()
            };
            
            // Keep only last 10 searches
            history.unshift(searchEntry);
            history = history.slice(0, 10);
            
            chrome.storage.local.set({searchHistory: history});
        });
    }

    // Focus on the job topic input when popup opens
    jobTopicInput.focus();
});