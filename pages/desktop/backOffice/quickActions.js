const Page = require('../../page');
const ClientPickerDialog = require('./Clients/clientsPickerDialog');


class QuickActions extends Page {
    constructor() {
        super();
        this.elements = {
            quickActionsButton: (".quick-actions button"),
            takePaymentButton: ("[data-qa='VcLargeQuickAction-point_of_sale']"),

        };
    }


    async takeSalePayment(clientName) {
        await this._openQuickActionsMenu();
        await this.clickElement(this.elements.takePaymentButton);
        await new ClientPickerDialog().chooseClient(clientName);
    }


    async _openQuickActionsMenu() {
        await this.clickElement(this.elements.quickActionsButton);
    }
}

module.exports = QuickActions;
