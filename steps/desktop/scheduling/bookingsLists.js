const {When} = require('@cucumber/cucumber');
const AppointmentsList = require('../../../pages/desktop/./backOffice/scheduling/appointmentsList.js');


When(/^user exports appointments list$/, async function () {
  await (await new AppointmentsList().goto()).exportAppointments();
});
