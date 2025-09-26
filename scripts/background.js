// Background Service Worker for LinkedIn Job Search Extension

// Install event - runs when the extension is first installed or updated
chrome.runtime.onInstalled.addListener((details) => {
    console.log('LinkedIn Job Search Extension installed/updated');
    
    if (details.reason === 'install') {
        // First-time installation
        console.log('Extension installed for the first time');
        
        // Initialize default settings
        chrome.storage.local.set({
            extensionSettings: {
                version: '1.0.0',
                installDate: new Date().toISOString(),
                searchCount: 0
            }
        });
        
        // Open welcome/instructions page (optional)
        // chrome.tabs.create({
        //     url: chrome.runtime.getURL('welcome.html')
        // });
    }
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
    console.log('LinkedIn Job Search Extension started');
});

// Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Background received message:', request);
    
    switch (request.action) {
        case 'incrementSearchCount':
            incrementSearchCount();
            sendResponse({success: true});
            break;
            
        case 'getSearchStats':
            getSearchStats().then(stats => {
                sendResponse(stats);
            });
            return true; // Keep message channel open for async response
            
        case 'clearSearchHistory':
            clearSearchHistory().then(() => {
                sendResponse({success: true});
            });
            return true;
            
        case 'openLinkedInJobs':
            chrome.tabs.create({
                url: 'https://www.linkedin.com/jobs/'
            });
            sendResponse({success: true});
            break;
            
        default:
            sendResponse({error: 'Unknown action'});
    }
});

// Handle tab updates to inject content script dynamically if needed
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Only act when the tab is completely loaded
    if (changeInfo.status === 'complete' && tab.url && tab.url.includes('linkedin.com')) {
        console.log('LinkedIn tab loaded:', tab.url);
        
        // You can inject additional scripts or perform actions here if needed
        // For example, you might want to check if the content script is properly loaded
    }
});

// Utility functions
async function incrementSearchCount() {
    try {
        const result = await chrome.storage.local.get(['extensionSettings']);
        const settings = result.extensionSettings || {};
        
        settings.searchCount = (settings.searchCount || 0) + 1;
        settings.lastSearchDate = new Date().toISOString();
        
        await chrome.storage.local.set({extensionSettings: settings});
        console.log('Search count incremented to:', settings.searchCount);
    } catch (error) {
        console.error('Error incrementing search count:', error);
    }
}

async function getSearchStats() {
    try {
        const result = await chrome.storage.local.get(['extensionSettings', 'searchHistory']);
        const settings = result.extensionSettings || {};
        const history = result.searchHistory || [];
        
        return {
            searchCount: settings.searchCount || 0,
            lastSearchDate: settings.lastSearchDate,
            installDate: settings.installDate,
            historyCount: history.length,
            recentSearches: history.slice(0, 5) // Last 5 searches
        };
    } catch (error) {
        console.error('Error getting search stats:', error);
        return {error: 'Failed to get stats'};
    }
}

async function clearSearchHistory() {
    try {
        await chrome.storage.local.remove(['searchHistory']);
        console.log('Search history cleared');
    } catch (error) {
        console.error('Error clearing search history:', error);
        throw error;
    }
}

// Handle extension context menu (right-click) options
chrome.runtime.onInstalled.addListener(() => {
    // Create context menu item for selected text
    chrome.contextMenus.create({
        id: 'searchSelectedText',
        title: 'Search "%s" jobs on LinkedIn',
        contexts: ['selection'],
        documentUrlPatterns: ['*://*/*'] // All websites
    });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'searchSelectedText') {
        const selectedText = info.selectionText.trim();
        
        if (selectedText) {
            // Open LinkedIn jobs with the selected text as search term
            const searchUrl = `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(selectedText)}`;
            chrome.tabs.create({url: searchUrl});
            
            // Increment search count
            incrementSearchCount();
        }
    }
});

// Keep service worker alive (important for Manifest V3)
const keepAlive = () => setInterval(chrome.runtime.getPlatformInfo, 20e3);
chrome.runtime.onStartup.addListener(keepAlive);
keepAlive();

// Handle alarms for periodic tasks (if needed)
chrome.alarms.onAlarm.addListener((alarm) => {
    console.log('Alarm triggered:', alarm.name);
    
    switch (alarm.name) {
        case 'dailyCleanup':
            // Clean up old search history entries
            performDailyCleanup();
            break;
    }
});

// Set up daily cleanup alarm
chrome.runtime.onInstalled.addListener(() => {
    chrome.alarms.create('dailyCleanup', {
        delayInMinutes: 1440, // 24 hours
        periodInMinutes: 1440 // Repeat every 24 hours
    });
});

async function performDailyCleanup() {
    try {
        const result = await chrome.storage.local.get(['searchHistory']);
        let history = result.searchHistory || [];
        
        // Keep only searches from the last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        history = history.filter(search => {
            const searchDate = new Date(search.timestamp);
            return searchDate > thirtyDaysAgo;
        });
        
        // Keep maximum 50 entries
        if (history.length > 50) {
            history = history.slice(0, 50);
        }
        
        await chrome.storage.local.set({searchHistory: history});
        console.log('Daily cleanup completed. History entries:', history.length);
    } catch (error) {
        console.error('Error during daily cleanup:', error);
    }
}

console.log('LinkedIn Job Search Extension: Background script loaded');