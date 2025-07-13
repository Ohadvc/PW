const Page = require('../../../page');
const envs = require('../../../../runtime/envs');
const {pagesPaths} = require('../../../enums');
const {scenarioContext} = require("../../../../runtime/context");


class AppointmentsList extends Page {
    constructor() {
        super();
        this.elements = {
            vueFrame: '[id="vue_iframe_layout"]',
            openExportDialogButton: ('.icon-export'),
            exportActionButton: ('[data-qa="vc-footer-Export"]'),
        }
    }

    async goto() {
        let gotoParams = {
            url: envs().urls.frontage + pagesPaths["appointments list"],
            title: 'Appointment List'
        };
        return super.goto(gotoParams);
    }


    async exportAppointments() {
        await this.clickElement(this.elements.openExportDialogButton);
        let downloadPromise = this.page.waitForEvent("download");
        await this.clickElement(this.elements.exportActionButton);
        await this.successToast();
        return scenarioContext.downloads.push(await downloadPromise);
    }


}

module.exports = AppointmentsList;