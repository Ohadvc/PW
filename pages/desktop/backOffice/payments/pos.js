const Page = require('../../../page');
const QrCode = require('../payments/dialogs/qrCode');
const {scenarioContext} = require('../../../../runtime/context');
const CATALOG_ITEMS_TABS = {'Services': '0', 'Products': '1'};


class Pos extends Page {
    constructor() {
        super();
        this.elements = {
            addUnpaidItemsToCheckout: ('.client-details-container [role="alert"] [type="button"]'),
            billableItemName: ('.billable-item-container__name'),
            catalogItemShow: ('.v-window-item--active .catalog-item'),
            catalogItem: (serviceName) => (`.catalog-item[data-qa="catalog-item-${serviceName}"]`),
            addItem: (itemName) => (`[data-qa="catalog-item-${itemName}"] [data-qa="add-item"]`),
            // catalogTab: (tabOrder) => (`.v-window-item--active[data-qa="VcTabs-tab-content-${tabOrder}"]`),
            catalogTab: (tabOrder) => (`[data-qa="VcTabs-tab-content-${tabOrder}"]`),
            checkoutBtn: ('[data-qa="checkout-actions-activator"]'),
            recordPaymentBtn: ('[data-qa="checkout-action-record"]'),
            chargePaymentBtn: ('[data-qa="checkout-action-charge"]'),
            sendLinkBtn: ('[data-qa="checkout-action-send"]'),
            payWithQrCodeBtn: ('[data-qa="checkout-action-qr"]'),
            completeSaleBtn: ('[data-qa="checkout-action-freeCheckout"]'),

        }
    }


    async addAllOpenPaymentRequests() {
        await this.clickElement(this.elements.addUnpaidItemsToCheckout);
    }

    async _selectPosTab(tabName) {
        await this.getElementVisible(this.elements.catalogItemShow);
        const tabIsSelected = await this.elementCanBeFound(this.elements.catalogTab(CATALOG_ITEMS_TABS[tabName]));
        if (!tabIsSelected)
            await this.selectTab(tabName);
    }

    async _selectItemByName(category, itemName) {
        const item = this.selectorWithRoot(this.elements.catalogItem(itemName), this.elements.catalogTab(CATALOG_ITEMS_TABS[category]));
        await this.hoverElement(item);
        await this.clickElement(this.elements.addItem(itemName), category);
        const itemsInCheckout = await this.getElementsTexts(this.elements.billableItemName);
        return itemsInCheckout[itemsInCheckout.length - 1];
    }

    async _updateIndexWithExistingItems() {
        let index = 0;
        if (await this.elementCanBeFound(this.elements.billableItemName))
            index += await this.getElementsCount(this.elements.billableItemName);
        return index;
    }


    async selectItems(params) {
        if (params.open_requests) 
            await this.addAllOpenPaymentRequests();
        
        let index = await this._updateIndexWithExistingItems();
        
        if (params.service_items) {
            await this._selectPosTab('Services');
            for (const item of params.service_items.split(',')) {
                const addedItem = await this._selectItemByName('Services', item);
                await this._validateAddedItem(index++, addedItem, item);
            }
        }
        if (params.product_items) {
            await this._selectPosTab('Products');
            for (const item of params.product_items.split(',')) {
                const addedItem = await this._selectItemByName('Products', item);
                await this._validateAddedItem(index++, addedItem, item);
            }
        }
    }

    async _validateAddedItem(index, addedItem, expectedItem) {
        const itemsInCheckout = await this.getElementsCount(this.elements.billableItemName);
        if ((index + 1 !== itemsInCheckout) || (addedItem !== expectedItem)) {
            throw new Error(`the added item: "${expectedItem}", is not equeal to ("${addedItem}")`);
        }
    }

    async performPaymentAction(paymentFlow, paymentParams = null) {
        if (!paymentFlow) return;
        const current_url = await this.getURL();
        switch (paymentFlow) {
            case "record":
            case "record-payment":
                await this.recordPaymentSale(paymentParams);
                break;
            case "charge":
            case "charge-payment":
                await this.chargePaymentSale(paymentParams);
                break;
            case "send-link":
                await this.sendLinkSale();
                break;
            case "grab-link":
                await this.grabQrCodeLink();
                return;
            case "complete":
                await this.completeSale();
                break;
        }
        await this.urlChanged(current_url);
    }

    async recordPaymentSale(paymentParams) {
        await this.selectDropdownOptionByLocators(this.elements.checkoutBtn, this.elements.recordPaymentBtn);
        const params = paymentParams ?? {};
        params.saleMode = true;
        await (await new TakePaymentDialog().goto()).takePayment(params);
    }

    async chargePaymentSale(paymentParams) {
        await this.selectDropdownOptionByLocators(this.elements.checkoutBtn, this.elements.chargePaymentBtn);
        const params = paymentParams ?? {};
        params.saleMode = true;
        params.payment_type = paymentTypes.CHARGE;
        await (await new TakePaymentDialog().goto()).takePayment(params);
    }

    async sendLinkSale() {
        await this.selectDropdownOptionByLocators(this.elements.checkoutBtn, this.elements.sendLinkBtn);
        await (await new TakePaymentDialog().goto()).sendPaymentLinkToClient({saleMode: true});
        await this.successToast();
    }

    async grabQrCodeLink() {
        await this.selectDropdownOptionByLocators(this.elements.checkoutBtn, this.elements.payWithQrCodeBtn);
        scenarioContext.grabbedLink = await new QrCode().grabQrCodeLink();
    }

    async completeSale() {
        await this.selectDropdownOptionByLocators(this.elements.checkoutBtn, this.elements.completeSaleBtn);
        await this.successToast();
    }


}

module.exports = Pos;
