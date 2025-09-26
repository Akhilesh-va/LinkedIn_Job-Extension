// LinkedIn Job Search Content Script
(function() {
    'use strict';

    // Listen for messages from the popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'performJobSearch') {
            performJobSearch(request.searchParams)
                .then(result => sendResponse(result))
                .catch(error => {
                    console.error('Job search error:', error);
                    sendResponse({success: false, error: error.message});
                });
            return true; // Keep the message channel open for async response
        }
    });

    async function performJobSearch(searchParams) {
        try {
            console.log('Starting LinkedIn job search with params:', searchParams);

            // Navigate to LinkedIn jobs page if not already there
            if (!window.location.href.includes('/jobs/')) {
                window.location.href = 'https://www.linkedin.com/jobs/';
                // Wait for page to load
                await waitForPageLoad();
            }

            // Wait for the search elements to be available
            await waitForElement('.jobs-search-box__text-input[aria-label="Search by title, skill, or company"]', 10000);

            // Clear and fill the job title/keywords field
            const jobTitleInput = document.querySelector('.jobs-search-box__text-input[aria-label="Search by title, skill, or company"]');
            if (jobTitleInput) {
                await clearAndFillInput(jobTitleInput, searchParams.jobTopic);
                console.log('Job title filled:', searchParams.jobTopic);
            } else {
                throw new Error('Job title input field not found');
            }

            // Fill location if provided
            if (searchParams.location) {
                const locationInput = document.querySelector('.jobs-search-box__text-input[aria-label="City, state, or zip code"]');
                if (locationInput) {
                    await clearAndFillInput(locationInput, searchParams.location);
                    console.log('Location filled:', searchParams.location);
                }
            }

            // Wait a moment for any auto-suggestions to appear
            await sleep(1000);

            // Submit the search
            const searchButton = document.querySelector('.jobs-search-box__submit-button') || 
                               document.querySelector('[data-tracking-control-name="public_jobs_jobs-search-bar_base-search-bar-search-submit"]');
            
            if (searchButton) {
                searchButton.click();
                console.log('Search submitted');
                
                // Wait for search results to load
                await waitForElement('.jobs-search-results-list', 15000);
                
                // Apply additional filters if specified
                await applyFilters(searchParams);
                
                return {success: true, message: 'Job search completed successfully'};
            } else {
                throw new Error('Search button not found');
            }

        } catch (error) {
            console.error('Error performing job search:', error);
            return {success: false, error: error.message};
        }
    }

    async function applyFilters(searchParams) {
        try {
            // Wait for filters to be available
            await sleep(2000);

            // Apply experience level filter
            if (searchParams.experienceLevel) {
                await applyExperienceLevelFilter(searchParams.experienceLevel);
            }

            // Apply remote work filter
            if (searchParams.remoteOnly) {
                await applyRemoteFilter();
            }

            console.log('Filters applied successfully');
        } catch (error) {
            console.log('Filter application failed:', error.message);
            // Don't throw error, as basic search should still work
        }
    }

    async function applyExperienceLevelFilter(experienceLevel) {
        // Look for experience level filter button
        const filterButtons = document.querySelectorAll('[data-tracking-control-name="public_jobs_f_E"]');
        if (filterButtons.length === 0) {
            // Try alternative selectors
            const allButtons = document.querySelectorAll('button');
            for (let button of allButtons) {
                if (button.textContent.toLowerCase().includes('experience level')) {
                    button.click();
                    await sleep(1000);
                    break;
                }
            }
        } else {
            filterButtons[0].click();
            await sleep(1000);
        }

        // Select the appropriate experience level
        const experienceLevels = {
            '1': 'Internship',
            '2': 'Entry level',
            '3': 'Associate',
            '4': 'Mid-Senior level',
            '5': 'Director',
            '6': 'Executive'
        };

        const targetLevel = experienceLevels[experienceLevel];
        if (targetLevel) {
            const checkboxes = document.querySelectorAll('input[type="checkbox"]');
            for (let checkbox of checkboxes) {
                const label = checkbox.closest('label') || checkbox.parentElement.querySelector('span');
                if (label && label.textContent.includes(targetLevel)) {
                    if (!checkbox.checked) {
                        checkbox.click();
                        await sleep(500);
                    }
                    break;
                }
            }
        }
    }

    async function applyRemoteFilter() {
        // Look for remote/workplace type filter
        const buttons = document.querySelectorAll('button');
        for (let button of buttons) {
            const text = button.textContent.toLowerCase();
            if (text.includes('remote') || text.includes('workplace type')) {
                button.click();
                await sleep(1000);
                
                // Look for remote option
                const checkboxes = document.querySelectorAll('input[type="checkbox"]');
                for (let checkbox of checkboxes) {
                    const label = checkbox.closest('label') || checkbox.parentElement.querySelector('span');
                    if (label && label.textContent.toLowerCase().includes('remote')) {
                        if (!checkbox.checked) {
                            checkbox.click();
                            await sleep(500);
                        }
                        break;
                    }
                }
                break;
            }
        }
    }

    async function clearAndFillInput(input, value) {
        // Focus the input
        input.focus();
        
        // Clear existing content
        input.value = '';
        
        // Select all and delete (in case of React controlled components)
        input.select();
        document.execCommand('delete');
        
        // Type the new value
        input.value = value;
        
        // Trigger input events for React/modern frameworks
        const inputEvent = new Event('input', { bubbles: true });
        const changeEvent = new Event('change', { bubbles: true });
        
        input.dispatchEvent(inputEvent);
        input.dispatchEvent(changeEvent);
        
        // Wait a moment for the input to register
        await sleep(500);
    }

    function waitForElement(selector, timeout = 10000) {
        return new Promise((resolve, reject) => {
            const element = document.querySelector(selector);
            if (element) {
                resolve(element);
                return;
            }

            const observer = new MutationObserver(() => {
                const element = document.querySelector(selector);
                if (element) {
                    observer.disconnect();
                    resolve(element);
                }
            });

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            setTimeout(() => {
                observer.disconnect();
                reject(new Error(`Element ${selector} not found within ${timeout}ms`));
            }, timeout);
        });
    }

    function waitForPageLoad() {
        return new Promise((resolve) => {
            if (document.readyState === 'complete') {
                resolve();
                return;
            }

            window.addEventListener('load', resolve);
            
            // Fallback timeout
            setTimeout(resolve, 5000);
        });
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Initialize content script
    console.log('LinkedIn Job Search Extension: Content script loaded');
    
    // Show a subtle notification that the extension is active
    if (window.location.href.includes('linkedin.com')) {
        // Create a small indicator
        const indicator = document.createElement('div');
        indicator.innerHTML = '🔍 Job Search Extension Active';
        indicator.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            background: #0077B5;
            color: white;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
            font-family: Arial, sans-serif;
            z-index: 10000;
            opacity: 0.9;
            transition: all 0.3s ease;
            cursor: pointer;
        `;
        
        document.body.appendChild(indicator);
        
        // Auto-hide the indicator after 3 seconds
        setTimeout(() => {
            if (indicator.parentNode) {
                indicator.style.opacity = '0';
                setTimeout(() => {
                    if (indicator.parentNode) {
                        indicator.parentNode.removeChild(indicator);
                    }
                }, 300);
            }
        }, 3000);
        
        // Hide on click
        indicator.addEventListener('click', () => {
            indicator.style.opacity = '0';
            setTimeout(() => {
                if (indicator.parentNode) {
                    indicator.parentNode.removeChild(indicator);
                }
            }, 300);
        });
    }
})();