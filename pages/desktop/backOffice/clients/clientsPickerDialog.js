const Page = require('../../../page');


class ClientPickerDialog extends Page {
    constructor() {
        super();

        this.elements = {
            clientPicker: ('.client-picker-component'),
            searchInput: ('div.search-clients input'),
            noClientsIndicator: ('//md-list-item[contains(.,"No clients to display")]'),
            clientSearchResult: ('.md-dialog-container [role="list"]:not([ng-hide]) .main-client-info'),
        }

    }

    async chooseClient(client_full_name) {
        await this._applyFilter(client_full_name);
        const client = await this._getSearchResults();
        await client.click();
    }

    async _applyFilter(client_full_name) {
        let preCount = await this._getClientsUpdatedCount();
        preCount = Number(preCount) || 1;
        await this.enterText(this.elements.searchInput, client_full_name);
        return await this.waitUntil(async () => {
            let postCount = Number(await this._getClientsUpdatedCount());
            return (postCount > preCount);
        }, `client picker search results didn't update for 20 seconds`, 20000);
    }

    async _getClientsUpdatedCount() {
        return this.getElementAttribute(this.elements.clientPicker, 'data-clients-updated-count');
    }

    async _getSearchResults() {
        return await this.waitFor(async () => {
            const no_clients = await this.elementCanBeFound(this.elements.noClientsIndicator);
            if (no_clients)
                return [];

            const clients = await this.getLocator(this.elements.clientSearchResult);
            if (await clients.count() > 0)
                return clients.count() > 1 ? clients.nth[0] : clients;

        }, `Couldn't get search results`);
    }

}

module.exports = ClientPickerDialog;