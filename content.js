// ScreenSafe Blur Content Script

let settings = {
    enabled: true,
    blurEmail: true,
    blurPhone: true,
    blurNumbers: true,
    blurPassword: true,
    keywords: []
};

// Regex Patterns
const patterns = {
    email: /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g,
    phone: /(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})(?: *x(\d+))?\b/g,
    numeric: /\b\d{6,}\b/g // 6+ consecutive digits
};

// Initialize
chrome.storage.local.get(['enabled', 'blurEmail', 'blurPhone', 'blurNumbers', 'blurPassword', 'keywords'], (result) => {
    settings = { ...settings, ...result };
    if (settings.enabled) {
        processPage();
    }
});

// Listen for settings changes
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === "SETTINGS_UPDATE") {
        settings = message.settings;
        if (settings.enabled) {
            processPage();
        } else {
            removeBlur();
        }
    }
});

// Observe DOM changes to handle dynamic content
const observer = new MutationObserver((mutations) => {
    if (!settings.enabled) return;

    let shouldProcess = false;
    mutations.forEach(mutation => {
        if (mutation.addedNodes.length > 0) {
            shouldProcess = true;
        }
    });

    if (shouldProcess) {
        processPage();
    }
});

observer.observe(document.body, {
    childList: true,
    subtree: true
});

function processPage() {
    const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode: function (node) {
                // Skip script, style, and already processed nodes
                if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT'].includes(node.parentElement.tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (node.parentElement.classList.contains('ssb-blur-wrapper')) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    const nodesToProcess = [];
    while (walker.nextNode()) {
        nodesToProcess.push(walker.currentNode);
    }

    nodesToProcess.forEach(node => {
        const text = node.nodeValue;
        if (!text.trim()) return;

        let shouldBlur = false;

        // Check patterns
        if (settings.blurEmail && patterns.email.test(text)) shouldBlur = true;
        else if (settings.blurPhone && patterns.phone.test(text)) shouldBlur = true;
        else if (settings.blurNumbers && patterns.numeric.test(text)) shouldBlur = true;

        // Check keywords
        if (!shouldBlur && settings.keywords.length > 0) {
            const lowerText = text.toLowerCase();
            if (settings.keywords.some(k => lowerText.includes(k.toLowerCase()))) {
                shouldBlur = true;
            }
        }

        if (shouldBlur) {
            blurNode(node);
        }
    });

    if (settings.blurPassword) {
        const passwordInputs = document.querySelectorAll('input[type="password"]');
        passwordInputs.forEach(input => {
            if (!input.dataset.ssbBlurred) {
                input.classList.add('ssb-blur-wrapper'); // Re-use the class for consistency or custom logic
                input.style.filter = 'blur(5px)';
                input.style.transition = 'filter 0.2s';
                input.dataset.ssbBlurred = 'true';

                // Optional: Add hover/click to reveal for password inputs too?
                // For now, let's keep it simple: blurred always unless disabled or explicitly clicked
                input.addEventListener('click', (e) => {
                    // temporarily unblur
                    if (input.style.filter !== 'none') {
                        input.style.filter = 'none';
                    } else {
                        input.style.filter = 'blur(5px)';
                    }
                });
            }
        });
    }
}

function blurNode(textNode) {
    const span = document.createElement('span');
    span.className = 'ssb-blur-wrapper';
    span.style.filter = 'blur(6px)';
    span.style.transition = 'filter 0.2s';
    span.style.cursor = 'pointer';
    span.title = 'Click to reveal (ScreenSafe Blur)';
    span.textContent = textNode.nodeValue;

    // Toggle blur on click
    span.addEventListener('click', (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (span.style.filter !== 'none') {
            span.style.filter = 'none';
            span.style.backgroundColor = 'rgba(255, 255, 0, 0.2)'; // Highlight revealed text
        } else {
            span.style.filter = 'blur(6px)';
            span.style.backgroundColor = 'transparent';
        }
    });

    if (textNode.parentNode) {
        textNode.parentNode.replaceChild(span, textNode);
    }
}

function removeBlur() {
    const wrappers = document.querySelectorAll('.ssb-blur-wrapper');
    wrappers.forEach(span => {
        // If it's a password input, just remove style
        if (span.tagName === 'INPUT') {
            span.style.filter = 'none';
            span.classList.remove('ssb-blur-wrapper');
            delete span.dataset.ssbBlurred;
        } else {
            const textNode = document.createTextNode(span.textContent);
            if (span.parentNode) {
                span.parentNode.replaceChild(textNode, span);
            }
        }
    });
}
