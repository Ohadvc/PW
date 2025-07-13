const DOWNLOAD_LIST_FILE_TYPES = {calendar_view: 'Calendar View', bookings: 'Bookings'};
const {expect} = require('@playwright/test');
const Page = require("../../pages/Page");
const {Then} = require('@cucumber/cucumber');



Then(/^"(.*)" downloaded$/, async (filename) => {
    const expectedFileName = getExpectedDownloadTitle(filename);
    const downloadedFileName = await new Page().getLatestDownload();
    expect(downloadedFileName).toEqual(expect.stringContaining(expectedFileName));

});




function getExpectedDownloadTitle(fileName) {
    if (fileName === DOWNLOAD_LIST_FILE_TYPES.calendar_view) {
        const date = new Date(new Date().toLocaleDateString('en', {timeZone: "Etc/Zulu"})); // timezone is so time will be at GMT+0
        const options = {year: 'numeric', month: 'long', day: 'numeric'};
        const firstDay = new Date(date.getFullYear(), date.getMonth()+1, 1).toLocaleDateString('en', options);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 2, 0).toLocaleDateString('en', options);

        return `${fileName} - ${firstDay} - ${lastDay}.pdf`;
    }

    if (fileName === DOWNLOAD_LIST_FILE_TYPES.bookings) {
        const today = new Date();
        let dateTester = new Date();
        const calculationResultsInThisMonth = _checkCalculationOfPreviousMonth(today, dateTester);
        // when this month (30/3) has more days than previous month (28/2) - range needs to span from last day in previous month (28-30), not from this month minus last month's worth of days (30/2 -> 2/3).

        // const dateTester2 = _produceBusinessDate();
        // const lastDayOfMonth = _isTodayLastInMonth(today, dateTester2);
        // // when this month (30/9) has less days than last month (31/8) - range needs to span from last day in previous month (31-30), not from same date in previous month (30-30)


        let fromDate = new Date();
        // lastDayOfMonth || calculationResultsInThisMonth? fromDate.setMonth(fromDate.getMonth() - 1) : fromDate.setDate(0);
        !calculationResultsInThisMonth ? fromDate.setMonth(fromDate.getMonth() - 1) : fromDate.setDate(0);
        // if today is last day of month or if fromDate calculation results in this month - place last day of previous month

        const options = {year: 'numeric', month: '2-digit', day: '2-digit'};
        const start = fromDate.toLocaleString('en-US', options).split('/').join('-');
        const end = today.toLocaleString('en-US', options).split('/').join('-');
        return `${fileName}_${start}_to_${end}`;
    }

    return fileName;
}

function _checkCalculationOfPreviousMonth(today, dateTester) {
    dateTester.setMonth(dateTester.getMonth() - 1);
    return dateTester.getMonth() === today.getMonth();
}