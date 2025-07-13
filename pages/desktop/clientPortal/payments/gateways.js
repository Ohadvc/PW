const Page = require('../../../Page');
const {accountGateway} = require('../../../Enums');


class externalGateways extends Page {


    constructor() {
        super();

        this.elements = {
            mockPaymentSubmit: ('button[type=submit]'),
        }
    }


    async makePayment(gateway = accountGateway.MOCK) {
        if (gateway === accountGateway.MOCK)
            await this._payWithMock();
        // if (gateway === accountGateway.STRIPE)
        //     await this._payWithStripe();
    }

    async _payWithMock() {
        await this.windowOpenedAndClosed(async () =>
            this.clickElement(this.elements.mockPaymentSubmit), 'light-payment-gateway');
    }

}

module.exports = externalGateways;
