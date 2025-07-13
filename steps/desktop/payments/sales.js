const {When} = require('@cucumber/cucumber');
const QuickActions = require('../../../pages/desktop/./backOffice/quickActions');
const Pos = require("../../../pages/desktop/./backOffice/payments/pos");



When(/^user "(.*)" payment for client "(.*)" from pos$/, async function (paymentFlow, clientName, table) {
    await new QuickActions().takeSalePayment(clientName);
    const params = table.hashes()[0];
    await new Pos().selectItems(params);
    const paymentParams = params.payment_params ? JSON.parse(params.payment_params) : null;
    await new Pos().performPaymentAction(paymentFlow, paymentParams);
});