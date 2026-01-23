document.addEventListener('DOMContentLoaded', () => {
    const mainToggle = document.getElementById('mainToggle');
    const statusIndicator = document.getElementById('statusIndicator');
    const blurEmail = document.getElementById('blurEmail');
    const blurPhone = document.getElementById('blurPhone');
    const blurNumbers = document.getElementById('blurNumbers');
    const blurPassword = document.getElementById('blurPassword');
    const keywordInput = document.getElementById('keywordInput');
    const addKeywordBtn = document.getElementById('addKeywordBtn');
    const keywordsList = document.getElementById('keywordsList');

    // Load saved settings
    chrome.storage.local.get(['enabled', 'blurEmail', 'blurPhone', 'blurNumbers', 'blurPassword', 'keywords'], (result) => {
        mainToggle.checked = result.enabled !== false; // Default to true
        blurEmail.checked = result.blurEmail !== false;
        blurPhone.checked = result.blurPhone !== false;
        blurNumbers.checked = result.blurNumbers !== false;
        blurPassword.checked = result.blurPassword !== false;

        updateStatus(mainToggle.checked);
        renderKeywords(result.keywords || []);
    });

    // Event Listeners
    mainToggle.addEventListener('change', () => {
        updateStatus(mainToggle.checked);
        saveSettings();
    });

    [blurEmail, blurPhone, blurNumbers, blurPassword].forEach(checkbox => {
        checkbox.addEventListener('change', saveSettings);
    });

    addKeywordBtn.addEventListener('click', addKeyword);
    keywordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addKeyword();
    });

    function updateStatus(enabled) {
        statusIndicator.textContent = enabled ? 'ON' : 'OFF';
        statusIndicator.classList.toggle('on', enabled);
    }

    function saveSettings() {
        const settings = {
            enabled: mainToggle.checked,
            blurEmail: blurEmail.checked,
            blurPhone: blurPhone.checked,
            blurNumbers: blurNumbers.checked,
            blurPassword: blurPassword.checked,
            keywords: getKeywords()
        };

        chrome.storage.local.set(settings, () => {
            // Notify content script
            chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
                if (tabs[0]?.id) {
                    chrome.tabs.sendMessage(tabs[0].id, { type: "SETTINGS_UPDATE", settings });
                }
            });
        });
    }

    function addKeyword() {
        const keyword = keywordInput.value.trim();
        if (keyword) {
            chrome.storage.local.get(['keywords'], (result) => {
                const keywords = result.keywords || [];
                if (!keywords.includes(keyword)) {
                    keywords.push(keyword);
                    chrome.storage.local.set({ keywords }, () => {
                        renderKeywords(keywords);
                        keywordInput.value = '';
                        saveSettings(); // Trigger update
                    });
                }
            });
        }
    }

    function getKeywords() {
        const tags = document.querySelectorAll('.keyword-tag span:first-child');
        return Array.from(tags).map(tag => tag.textContent);
    }

    function renderKeywords(keywords) {
        keywordsList.innerHTML = '';
        keywords.forEach(keyword => {
            const tag = document.createElement('div');
            tag.className = 'keyword-tag';
            tag.innerHTML = `
        <span>${escapeHtml(keyword)}</span>
        <span class="keyword-remove" data-keyword="${escapeHtml(keyword)}">×</span>
      `;
            keywordsList.appendChild(tag);
        });

        // Add remove listeners
        document.querySelectorAll('.keyword-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                removeKeyword(e.target.dataset.keyword);
            });
        });
    }

    function removeKeyword(keywordToRemove) {
        chrome.storage.local.get(['keywords'], (result) => {
            const keywords = (result.keywords || []).filter(k => k !== keywordToRemove);
            chrome.storage.local.set({ keywords }, () => {
                renderKeywords(keywords);
                saveSettings();
            });
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
