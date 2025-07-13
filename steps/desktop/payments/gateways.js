const {When} = require('@cucumber/cucumber');
const PaymentsSettings = require('../../../pages/desktop/./backOffice/payments/paymentsSettings');



When(/^user configures mock payment gateway/, async function () {
    await new PaymentsSettings().goto();
    await new PaymentsSettings().configureMockPaymentGateway();
});