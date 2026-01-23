// Background Service Worker

// Initialize default settings on installation
chrome.runtime.onInstalled.addListener(() => {
    chrome.storage.local.get(['enabled', 'blurEmail', 'blurPhone', 'blurNumbers', 'keywords'], (result) => {
        if (result.enabled === undefined) {
            chrome.storage.local.set({
                enabled: true,
                blurEmail: true,
                blurPhone: true,
                blurNumbers: true,
                blurPassword: true,
                keywords: []
            });
        }
    });
});
