const {scenarioContext} = require('../../runtime/context');
const {When} = require("@cucumber/cucumber");
const ClientPortalLinkCheckout = require("../../pages/desktop/clientPortal/payments/linkCheckout");
// const CPMobilePaymentConfirmation = require(".//ClientPortal/Payments/paymentConfirmation");
const Page = require('../../pages/page.js');
// const AppointmentsList = require("../../pages/desktop/backOffice/scheduling/appointmentsList");

When(/^client pays via link on mobile in another tab$/, async function () {
    // const link = scenarioContext.grabbedLink;
    await new Page().openNewWindow();
    await new Page().goto({url: scenarioContext.grabbedLink});
    // await new Page().goto({url: scenarioContext.grabbedLink, locator: `.continue-btn`});

    // await new ClientPortalLinkCheckout().goto(link);
    await new ClientPortalLinkCheckout().payOnPaymentRequest();
    debugger
    // await new CPMobilePaymentConfirmation().paymentConfirmationReached());
    // await new Page().closeWindow();
});