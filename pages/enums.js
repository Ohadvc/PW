const paymentTypes = {
  RECORD: 'record',
  CHARGE: 'charge',
};
const accountGateway = {
  MOCK: 'mock',
  STRIPE: 'stripe',
};

const pagesPaths = {
  'appointments list': '/app/appointment-list',
  'events list': '/app/event-list',
  'calendar': '/app/calendar',
  "documents": '/app/documents',
  "clients": '/app/clients',
  "client portal's settings": '/app/client-portal-editor',
  'services settings': '/app/settings/services',
  "packages settings": "/app/settings/coupons",
  "payments settings": "/app/settings/payments",
  "pdf customization": "/app/settings/payments?tab=pdf_customization",
  "taxes settings": "/app/settings/payments?tab=taxes",
};

module.exports = {paymentTypes, accountGateway, pagesPaths};