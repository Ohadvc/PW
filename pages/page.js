const {scenarioContext} = require('../runtime/context');
const {getPwPage} = require('../runtime/world');

// const {expect} = require('@playwright/test');

class Page {
    async init() {
        this.page = await getPwPage();
        this.currentFrame = this.page.mainFrame();
    }

    constructor() {
        this.page = scenarioContext.pages.at(-1);
        this.currentFrame = this.currentFrame || scenarioContext.firstFrame;

        this.pageElements = {
            successToast: ('.vcita-alert-success'),
            angularFrame: '[id="a ngular-iframe"]',
            vueFrame: '[id="vue_iframe_layout"]',
            tabItem: ('div.v-tab, md-tab-item>span, .v-tabs__item'),

        }
    }

    /**
     * Navigate to the page using the following options:
     * @param url - if specified navigation is done by using this url
     * @param locator - if specified wait for this element after navigation
     * @returns {this} Instance of MyClass
     */

    async goto({url, locator} = {}) {
        await this.init();
        this.currentFrame = this.page.mainFrame();
        let currentUrl = await this.page.url();
        if (currentUrl !== url)
            await this.page.goto(url);
        await this.page.waitForLoadState("domcontentloaded");
        await this.page.waitForLoadState("load");
        if (locator)
            await this.getLocator(locator);
        return this;
    }

    async getURL() {
        return await this.page.url();
    }

    async successToast() {
        const locator = this.page.locator(this.pageElements.successToast);
        await locator.waitFor({state: 'visible'});
        await locator.waitFor({state: 'hidden'});
    }


    async clickElement(selector) {
        await this._findFrameWithElement(selector);
        await this.currentFrame.locator(selector).click();
    }

    async getElementAttribute(locator, attribute) {
        await this._findFrameWithElement(locator);
        return this.currentFrame.locator(locator).getAttribute(attribute);
    }

    async getLocator(selector) {
        await this._findFrameWithElement(selector);
        return this.currentFrame.locator(selector);
    }

    selectorWithRoot(selector, rootSelector) {
        return `${rootSelector} >> ${selector}`;
    }

    // async getElements(locator) {
    //     await this._findFrameWithElement(locator);
    //     return this.currentFrame.$$locator(locator);
    // }

    async getElementsCount(locator) {
        await this._findFrameWithElement(locator);
        return this.currentFrame.locator(locator).count();

    }

    async getElementsTexts(selector) {
        await this._findFrameWithElement(selector);
        return this.currentFrame.locator(selector).allInnerTexts();
        // return this.currentFrame.locator(selector).allTextContents();
    }

    async getElementVisible(selector) {
        const locator = await this.getLocator(selector);
        const count = await locator.count();
        if (count > 0)
            return await locator.nth(0).isVisible();
        return locator.isVisible();
    }

    async _findFrameWithElement(selector) {
        return await this._searchElementInCurrentFrame(this.currentFrame, selector) ?
            true :
            await this.searchFramesForLocator(selector);

    }

    async elementCanBeFound(selector) {
        const locator = this.currentFrame.locator(selector);
        const locatorCount = await locator.count();
        return (locatorCount > 0)
    }

    async selectTab(tab_name) {
        const locator = await this.findInElementsByText(this.pageElements.tabItem, tab_name)
        await locator.click();
    }

    async findInElementsByText(selector, text) {
        const selectorWithText = `${selector} >> text=${text}`;
        return this.getLocator(selectorWithText);
    }

    async searchFramesForLocator(selector) {
        return await this.waitUntil(async () => {
            const frames = await this.page.frames();
            for (const frame of frames)
                if (await this._searchElementInCurrentFrame(frame, selector))
                    return true;
        }, `Element with locator "${selector}" not found in any frame`, 30000);
    }


    async _searchElementInCurrentFrame(frame, selector) {
        const locator = frame.locator(selector);
        const locatorCount = await locator.count();
        if (locatorCount > 0) {
            this.currentFrame = frame
            return true;
        }
    }

    async enterText(locator, text) {
        await this._findFrameWithElement(locator);
        await this.currentFrame.locator(locator).fill(text);
    }

    async selectDropdownOptionByLocators(dropdownLocator, value) {
        await this.clickElement(dropdownLocator);
        return await this.clickElement(value);
    }

    async selectDropdownOptionByValue(dropdownLocator, value) {
        await this._findFrameWithElement(dropdownLocator);
        await this.currentFrame.selectOption(dropdownLocator, value);
    }

    async selectDropdownOptionByLabel(dropdownLocator, option) {
        await this._findFrameWithElement(dropdownLocator);
        await this.currentFrame.selectOption(dropdownLocator, option);
    }

    async waitForExpectedElement(selector) {
        return await this.currentFrame.waitForSelector(selector);
    }

    async setElementStyleProperty(selector, property, value) {
        debugger
        const locator = await this.getLocator(selector);
        // const element = await this.page.$(selector);
        //
        // return await element.evaluate(
        return await this.currentFrame.locator.evaluate(
            // (locator, property, value) => {
            // locator.style[property] = value;
        // }, locator, property, value);
            `arguments[0].style.${property} = ${value}`, locator);
    }

    async hoverElement(selector) {
        await this._findFrameWithElement(selector);
        await this.currentFrame.locator(selector).hover();
    }

    // This function wraps the `while` loop with retries until the condition is met or the timeout is reached.
    async waitUntil(conditionFn, errorText = "Timeout reached before condition was met", timeout = 20000) {
        const endTime = Date.now() + timeout; // Calculate the end time for the loop
        while (Date.now() < endTime) {
            try {
                if (await conditionFn())
                    return true;
            } catch (e) {
                continue;
            }
        }
        throw new Error(errorText);
    }

    async waitFor(conditionFn, errorText = "Timeout reached before condition was met", timeout = 20000) {
        const endTime = Date.now() + timeout; // Calculate the end time for the loop
        while (Date.now() < endTime) {
            try {
                let result = await conditionFn();
                return result;
            } catch (e) {
                continue;
            }
        }
        throw new Error(errorText);
    }

    async urlChanged(current_url) {
        return await this.waitUntil(async () => {
            const updatedURL = await this.getURL();
            return updatedURL !== current_url ? updatedURL : null;
        }, `URL didn't changed from ${current_url}`);
    }

    async getLatestDownload() {
        const latestDownload = scenarioContext.downloads[scenarioContext.downloads.length - 1]
        return latestDownload.suggestedFilename();
    }

    async _listenForNewPage() {
        this.newPagePromise = scenarioContext.pwContext.waitForEvent('page');
        // this.newPagePromise = this.page.waitForEvent('page');
    }

    async _listenForClosedPage() {
        this.windowClosedPromise = this.page.waitForEvent('close');

    }

    async _switchToNewPage() {
        const newPage = await this.newPagePromise;
        await newPage.bringToFront();
        await newPage.waitForLoadState("domcontentloaded");
        scenarioContext.pages.push(newPage);
        this.page = newPage;
    }

    async switchToPreviousPage() {
        await this.windowClosedPromise;
        scenarioContext.pages.pop();
        this.page = scenarioContext.pages.at(-1);
        await this.page.waitForLoadState("domcontentloaded");
    }

    async windowOpenedAndClosed(fn, locator) {
        await this._listenForNewPage();
        await this.clickElement(locator);
        await this._switchToNewPage();
        await this._listenForClosedPage();
        await fn();
        await this.switchToPreviousPage();
    }

    async openNewWindow() {
        const newPage = await scenarioContext.pwContext.newPage();
        scenarioContext.pages.push(newPage);
        this.page = newPage;
        return this.currentFrame = newPage.mainFrame();
    }


}

module.exports = Page;
