const {When} = require('@cucumber/cucumber');
const clients_api = require('../../api/clients');
const {scenarioContext} = require('../../runtime/context');


When(/^user creates new client via API$/, async function (table) {
    for (const row of table.hashes()) {
        scenarioContext.clients[row.email] = await clients_api.create_client(row);
    }
});