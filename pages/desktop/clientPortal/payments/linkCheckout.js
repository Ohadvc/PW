const Page = require('../../../page');
const Gateways = require("./gateways");

class ClientPortalLinkCheckout extends Page {
    constructor() {
        super();

        this.elements = {
            proceedToPaymentButton: (`.continue-btn`),
        };
    }

    // async goto(url) {
    //     await super.goto({url: url, locator: this.elements.proceedToPaymentButton});
    //     return this;
    // }

    async payOnPaymentRequest(){
        await this.setElementStyleProperty(('.v-dialog__content.v-dialog__content--active'), 'zIndex', '2000');
        await this.clickElement(this.elements.proceedToPaymentButton);
        debugger
        await new Gateways().makePayment();
    }
}

module.exports = ClientPortalLinkCheckout;