const Page = require("../../../../page");

class QrCode extends Page {
    constructor() {
        super();

        this.elements = {
            qrCode: ('[id="qrcode"]'),
            qrContainer: ('.layout.align-center.justify-center.column.payment-content.pt-10'),
            qrPaidSuccessfully: ("[data-qa='payment-received']"),
            doneBtn: ("[data-qa='vc-footer-Done']"),
        };
    }

    async grabQrCodeLink() {
        return await this.waitFor(async () => {
            const qrCodeLink = await this.getElementAttribute(this.elements.qrContainer, 'data-link');
            if (qrCodeLink !== null)
                return qrCodeLink;
            throw new Error('QR code link is not found');
        });
    }

        // async paymentSuccessIsShown() {
    //     await this.getElement(this.elements.qrPaidSuccessfully);
    //     await this.clickElement(this.elements.doneBtn);
    // }
}

module.exports = QrCode;