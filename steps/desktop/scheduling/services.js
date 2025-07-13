const {Given} = require('@cucumber/cucumber');
const {scenarioContext} = require('../../../runtime/context');
const services_api = require('../../../api/services');



Given(/^user creates new service via API$/, async function (table) {
    for (let row of table.hashes()) {
        scenarioContext.services[row.service_name] = await services_api.create_service(row, scenarioContext.taxes);
    }
});