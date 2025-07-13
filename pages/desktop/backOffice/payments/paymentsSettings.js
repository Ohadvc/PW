const Page = require('../../../page');
const {pagesPaths} = require('../../../Enums');
const envs = require('../../../../runtime/envs');


class MockGatewayDialog extends Page {

    constructor() {
        super();

        this.elements = {
            secretInput: ('input[id="secret"]'),
            aliasInput: ('input[id="alias"]'),
            connectButton: ('button[type=submit]'),
            payButton: ('button[type=submit]'),
        };
    }

    async configure() {
        await this.enterText(this.elements.secretInput, 'bla');
        await this.enterText(this.elements.aliasInput, 'blu');
        await this.clickElement(this.elements.connectButton);
    }
}


class PaymentsSettings extends Page {
    constructor() {
        super();
        this.elements = {
            paymentProvidersDialog: ("[data-qa='item-payment-providers']"),
            MockGatewayContainer: (".md-dialog-container * [data-qa='provider-name-mock']"),
            connectButton: (".md-dialog-container * [data-qa='provider-name-mock'] * button.connection-button"),
            saveButton: (".md-dialog-container * [data-qa='providers-dialog-save']"),
        }
    }

    async goto({tabId} = {}) {
        const baseUrl = `${envs().urls.frontage}${pagesPaths["payments settings"]}`;
        const gotoParams = {
            url: tabId ? `${baseUrl}?tab=${tabId}` : baseUrl,
        };
        return super.goto(gotoParams);
    }

    async configureMockPaymentGateway() {
        await this.clickElement(this.elements.paymentProvidersDialog);
        await this.clickElement(this.elements.MockGatewayContainer);
        await this.windowOpenedAndClosed(async () =>
            new MockGatewayDialog().configure(), this.elements.connectButton);
        await this.clickElement(this.elements.saveButton);
        await this.successToast();
    }

}

module.exports = PaymentsSettings;
