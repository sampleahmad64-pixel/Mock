/**
 * XPath Tester - Logic Engine
 * Dynamically generates DOM nodes to match specific XPath selectors
 * and tracks user/extension interactions.
 */

const XPATH_DATA = [
    {
        section: "LONG ORDER EXECUTION",
        items: [
            { label: "flashClose", xpaths: ["(//span[normalize-space()='Flash Close'])[1]", "//button[contains(., 'Flash Close')]"] },
            { label: "modalClose", xpaths: ["//span[@class='ant-modal-close-x']//*[name()='svg']", "//span[@class='ant-modal-close-x']", "//button[@aria-label='Close']"] },
            { label: "orderInput", xpaths: ["//input[contains(@placeholder, 'Please enter quantity')]", "//input[contains(@placeholder, 'Quantity')]", "//input[contains(@class, 'order-input')]"] },
            { label: "longBtn", xpaths: ["//div[@data-testid='contract-trade-quick-open-long-btn']", "//button[contains(., 'Open Long')]", "//button[contains(@class, 'long-btn')]"] },
            { label: "openOrdersTab", xpaths: ["//div[@role='tab'][span[starts-with(normalize-space(), 'Open Order')]]", "//div[contains(@class, 'tab')][contains(., 'Open Order')]"] },
            { label: "openOrders1", xpaths: ["//span[normalize-space()='Open Orders(1)']"] },
            { label: "openOrders2", xpaths: ["//span[normalize-space()='Open Orders(2)']"] },
            { label: "cancelAll", xpaths: ["//a[normalize-space()='Cancel All']", "//button[normalize-space()='Cancel All']"] },
            { label: "confirmBtn", xpaths: ["//button[@type='button' and span[normalize-space()='Confirm']]", "//button[contains(@class, 'confirm')]", "//button[normalize-space()='Confirm']"] },
            { label: "confirmBtnPrimary", xpaths: ["//button[@class='ant-btn ant-btn-primary']//span[contains(text(),'Confirm')]"] },
            { label: "positionsTab", xpaths: ["//div[@role='tab'][span[starts-with(normalize-space(), 'Open Position')]]", "//div[contains(@class, 'tab')][contains(., 'Position')]"] },
            { label: "positions1", xpaths: ["//span[normalize-space()='Positions(1)']"] },
            { label: "positions2", xpaths: ["//span[normalize-space()='Positions(2)']"] },
            { label: "tpslTrailAmountInput", xpaths: ["(//input[@type='text'])[5]"] },
            { label: "tpslAmountInput", xpaths: ["(//input[@type='text'])[6]"] },
            { label: "closeLongBtn", xpaths: ["//button[@data-testid='contract-trade-close-long-btn']", "//button[contains(., 'Close Long')]"] }
        ]
    },
    {
        section: "SHORT ORDER EXECUTION",
        items: [
            { label: "shortBtn", xpaths: ["//div[@data-testid='contract-trade-quick-open-short-btn']", "//button[contains(., 'Open Short')]", "//button[contains(@class, 'short-btn')]"] },
            { label: "closeShortBtn", xpaths: ["//button[@data-testid='contract-trade-close-short-btn']", "//button[contains(., 'Close Short')]"] }
        ]
    },
    {
        section: "CLOSE POSITION EXECUTION",
        items: [
            { label: "modalCloseSpan", xpaths: ["//span[@class='ant-modal-close-x']"] }
        ]
    }
];

class XPathTester {
    constructor() {
        this.logContainer = document.getElementById('interaction-log');
        this.sectionsContainer = document.getElementById('test-sections');
        this.totalElementsEl = document.getElementById('total-elements');
        this.totalTriggersEl = document.getElementById('total-triggers');
        this.clearBtn = document.getElementById('clear-log');
        
        this.elementsCount = 0;
        this.triggersCount = 0;
        
        this.init();
    }

    init() {
        this.clearBtn.addEventListener('click', () => this.clearLog());
        this.renderSections();
        this.totalElementsEl.textContent = this.elementsCount;
    }

    renderSections() {
        this.sectionsContainer.innerHTML = '';
        
        XPATH_DATA.forEach(sectionData => {
            const section = document.createElement('section');
            section.className = 'section-card';
            
            const title = document.createElement('h2');
            title.textContent = sectionData.section;
            section.appendChild(title);
            
            const grid = document.createElement('div');
            grid.className = 'element-grid';
            
            sectionData.items.forEach(item => {
                item.xpaths.forEach(xpath => {
                    const container = this.createElementFromXPath(xpath, item.label);
                    if (container) {
                        grid.appendChild(container);
                        this.elementsCount++;
                    }
                });
            });
            
            section.appendChild(grid);
            this.sectionsContainer.appendChild(section);
        });
    }

    createElementFromXPath(xpath, label) {
        const container = document.createElement('div');
        container.className = 'element-container';
        
        const labelEl = document.createElement('div');
        labelEl.className = 'element-label';
        labelEl.textContent = label;
        container.appendChild(labelEl);

        const wrapper = document.createElement('div');
        wrapper.className = 'element-wrapper';
        
        let el;
        
        // Simple heuristic-based element generation from XPath
        if (xpath.includes('button') || xpath.includes('btn')) {
            el = document.createElement('button');
            el.className = 'mock-btn';
            el.textContent = this.extractText(xpath) || 'Action';
        } else if (xpath.includes('input')) {
            el = document.createElement('input');
            el.className = 'mock-input';
            el.placeholder = this.extractPlaceholder(xpath) || 'Enter value...';
            if (xpath.includes("@type='text'")) el.setAttribute('type', 'text');
        } else if (xpath.includes('span') || xpath.includes('div') || xpath.includes('a')) {
            const tagName = xpath.match(/^\/\/([a-z]+)/)?.[1] || 'div';
            el = document.createElement(tagName);
            el.textContent = this.extractText(xpath) || 'Text Element';
            if (xpath.includes('[contains(@class, \'tab\')]') || xpath.includes('role=\'tab\'')) {
                el.className = 'mock-tab';
            }
        }

        if (!el) return null;

        // Apply attributes found in XPath
        const classMatch = xpath.match(/@class='([^']+)'/);
        if (classMatch) el.className += ' ' + classMatch[1];

        const dataTestIdMatch = xpath.match(/@data-testid='([^']+)'/);
        if (dataTestIdMatch) el.setAttribute('data-testid', dataTestIdMatch[1]);

        const roleMatch = xpath.match(/@role='([^']+)'/);
        if (roleMatch) el.setAttribute('role', roleMatch[1]);

        const ariaLabelMatch = xpath.match(/@aria-label='([^']+)'/);
        if (ariaLabelMatch) el.setAttribute('aria-label', ariaLabelMatch[1]);

        // Special case for nested structures like //button[span[...]]
        if (xpath.includes('span[normalize-space()')) {
            const spanText = this.extractText(xpath);
            if (spanText && el.tagName === 'BUTTON') {
                const span = document.createElement('span');
                span.textContent = spanText;
                el.appendChild(span);
            }
        }

        // Attach specific listeners based on element type to prevent redundant triggering (e.g., focus + click)
        let eventTypes = ['click'];
        if (el.tagName === 'INPUT') {
            eventTypes = ['input', 'change'];
        } else if (el.tagName === 'BUTTON' || el.tagName === 'A' || el.classList.contains('mock-btn') || el.classList.contains('mock-tab')) {
            eventTypes = ['click'];
        } else {
            eventTypes = ['click', 'focus']; // Generic elements
        }

        eventTypes.forEach(eventType => {
            el.addEventListener(eventType, (e) => {
                const now = Date.now();
                const lastTime = el._lastAction || 0;

                // Debounce to prevent rapid fire (e.g., dblclick or rapid extension scripts)
                if (now - lastTime < 500) return;

                el._lastAction = now;
                el._lastType = eventType;
                this.logInteraction(label, eventType, xpath, el, true);
            });
        });

        wrapper.appendChild(el);
        container.appendChild(wrapper);

        // Add XPath reference
        const ref = document.createElement('div');
        ref.className = 'xpath-ref';
        ref.style.fontSize = '0.65rem';
        ref.style.color = 'var(--text-secondary)';
        ref.style.marginTop = '0.5rem';
        ref.style.whiteSpace = 'nowrap';
        ref.style.overflow = 'hidden';
        ref.style.textOverflow = 'ellipsis';
        ref.title = xpath;
        ref.textContent = xpath;
        container.appendChild(ref);

        return container;
    }

    extractText(xpath) {
        let match = xpath.match(/normalize-space\(\)='([^']+)'/);
        if (!match) match = xpath.match(/contains\(\.,\s*'([^']+)'\)/);
        if (!match) match = xpath.match(/contains\(text\(\),\s*'([^']+)'\)/);
        if (!match) match = xpath.match(/starts-with\(normalize-space\(\),\s*'([^']+)'\)/);
        return match ? match[1] : null;
    }

    extractPlaceholder(xpath) {
        const match = xpath.match(/contains\(@placeholder,\s*'([^']+)'\)/);
        return match ? match[1] : null;
    }

    logInteraction(label, eventType, xpath, element, incrementCounter = true) {
        // Visual feedback
        element.classList.remove('triggered');
        void element.offsetWidth; // trigger reflow
        element.classList.add('triggered');

        // Update stats
        if (incrementCounter) {
            this.triggersCount++;
            this.totalTriggersEl.textContent = this.triggersCount;
        }

        // Add log entry
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        
        const timestamp = new Date().toLocaleTimeString();
        entry.innerHTML = `
            <span class="time">${timestamp}</span>
            <span class="type">[${eventType.toUpperCase()}]</span>
            <span class="label">${label}</span>
        `;
        
        if (this.logContainer.querySelector('.log-placeholder')) {
            this.logContainer.innerHTML = '';
        }
        
        this.logContainer.insertBefore(entry, this.logContainer.firstChild);
        
        // Show notification
        this.showNotification(`Trigger: ${label} via ${eventType}`);
    }

    showNotification(message) {
        const container = document.getElementById('notification-container');
        const note = document.createElement('div');
        note.className = 'notification';
        note.textContent = message;
        
        container.appendChild(note);
        
        setTimeout(() => {
            note.style.opacity = '0';
            note.style.transform = 'translateY(10px)';
            setTimeout(() => note.remove(), 300);
        }, 2000);
    }

    clearLog() {
        this.logContainer.innerHTML = '<div class="log-placeholder">Waiting for interactions...</div>';
        this.triggersCount = 0;
        this.totalTriggersEl.textContent = '0';
    }
}

// Injected SVG for close buttons if needed
document.addEventListener('DOMContentLoaded', () => {
    new XPathTester();
});
