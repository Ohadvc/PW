const auto_account = require('./auto_account');
const accounts = require('../api/accounts');
const directories = require('../api/directories');
const apps = require('../api/apps');
const notifications_api = require("../api/notification_center");
const identities_api = require('../api/identities');
const clients_api = require('../api/clients');
const operatorPortal = require('../api/operator_portal');
const {scenarioContext} = require('./context');
const {globalContext} = require('./global_context');


async function cleanUp(scenarioFailed) {

  if (globalContext.existing)
    await clearMonitoringCreatedClients();

  await clearIdentities();

  await clearApps();

  await clearPurchasables();

  await clearNotifications();

  await clearFeatureFlags();

  await clearManualAccounts();
  // Check these to determine whether account deletion should be skipped:
  // 1) there's an auto-account to be deleted, and that the scenario didn't fail (keep account of failed test runs)
  // 2) this account wasn't marked to be kept by existing\keep markers
  const skipAccountDeletion = (!scenarioContext.auto_account || scenarioFailed || globalContext.existing);
  if (!skipAccountDeletion)
    await auto_account.delete_automatic_account();

  await clearDirectory();
}

// delete all directories created during scenario
async function clearDirectory() {
  scenarioContext.directories.forEach(directory => {
    console.log('Deleting created directory ' + (directory.directory_name || directory.brand_name));
    directories.delete_directory(directory.directory_uid || directory.uid);
  });
}

// delete all explicitly create purchasable
async function clearPurchasables() {
  if (scenarioContext.purchasables.length > 0) {
    const purchasableUids = scenarioContext.purchasables.map(pu => pu.uid);
    const filters = 'filter[uid][in]=' + purchasableUids.join(',');
    await apps.delete_purchasables(filters);
  }
}

// delete all apps created during scenario and their purchasables
async function clearApps() {
  const paidApps = scenarioContext.apps?.filter(app => app.isPaid);

  if (paidApps.length > 0) {
    const itemUids = paidApps.map(app => app.app_code_name);
    const filters = 'filter[item_uid][in]=' + itemUids.join(',');
    await apps.delete_purchasables(filters);
  }

  scenarioContext.apps.forEach(app => {
    console.log('Deleting created app ' + app.app_code_name);
    apps.delete_app(app.app_code_name);
  });
}

// delete all notifications templates created during scenario
async function clearNotifications() {
  scenarioContext.notifications.forEach( notification => {
    console.log('Deleting created notification metadata ' + notification.code_name);
    notifications_api.delete_notification_metadata(notification.code_name, notification.token);
  });
}

// delete all accounts created during scenario
async function clearManualAccounts() {
  (Object.values(scenarioContext.accounts)).forEach(account => {
    console.log('Deleting manually created account ' + account.admin_account.email);
    accounts.delete_account(account.business.id);
  });
}

// delete all identities created during scenario
async function clearIdentities() {
  scenarioContext.identities.forEach(createdIdentity => {
    console.log('Deleting created identity ' + createdIdentity.name);
    identities_api.delete_identity(scenarioContext.operator_token, createdIdentity.uid);
  });
}

// delete all feature flags created during scenario
async function clearFeatureFlags() {
  scenarioContext.feature_flags.forEach(feature_flag => {
    console.log('Deleting created feature flag ' + feature_flag.name);
    operatorPortal.delete_feature_flag(feature_flag.id, scenarioContext.operator_token);
  });
}

// delete active monitoring clients created during scenario
async function clearMonitoringCreatedClients() {
  const allEmails = Object.keys(scenarioContext.clients);

  for (const email of allEmails) {
    console.log('Deleting created client ' + scenarioContext.clients[email].name + ' email: ' + email);
    await clients_api.delete_client(scenarioContext.clients[email].id);
  }
}

exports.cleanUp = cleanUp;