const fs = require('fs');
const accounts = require('../api/accounts');
const {scenarioContext} = require('./context');
const {globalContext} = require('./global_context');
const staffs_api = require('../api/staffs');
const chalk = require('chalk');



async function create(feature_flags = [], params = null, denied_feature_flags = []) {
  const flags = scenarioContext.account_feature_flags.concat(feature_flags);
  const deniedFlags = scenarioContext.denied_feature_flags.concat(denied_feature_flags);
  let auto_account_details = _generate_auto_account_details_from_template(params?.subscription_package);

  console.log(`Creating automatic account ${chalk.cyan(auto_account_details.email)} on directory ${chalk.cyan(scenarioContext.directory)}`);

  scenarioContext.auto_account = await accounts.create_automatic_account({...auto_account_details, ...params}, flags, deniedFlags);
  Object.assign(scenarioContext.auto_account, auto_account_details);
  return _addBusinessDetails();
}

async function create_if_needed(feature_flags, params) {
  if (scenarioContext.auto_account)
    return;
  if (globalContext.existing)
    return await useExistingAccount();
  return create(feature_flags, params);
}

async function save_auto_account() {
  const accountPath = _get_account_file_name();
  fs.writeFileSync(accountPath, JSON.stringify(scenarioContext.auto_account, null, 2) , 'utf-8');
  return console.log(chalk.green(`Saved ${scenarioContext.auto_account.email} to ${accountPath}`));
}

async function useExistingAccount() {
  scenarioContext.auto_account = JSON.parse(fs.readFileSync(_get_account_file_name()));
  console.log(`Using existing account ${chalk.cyan(scenarioContext.auto_account.email)} on directory ${chalk.cyan(context.directory)}`);
  return _addBusinessDetails();
}

async function delete_automatic_account() {
  console.log('Deleting automatic account ' + chalk.cyan(scenarioContext.auto_account.email));
  await accounts.delete_account(scenarioContext.auto_account.pivot_uid);
}

async function _addBusinessDetails() {
  const adminDetails = (await staffs_api.get_V2_staffs())[0];
  scenarioContext.auto_account.timeZone = adminDetails.time_zone_name;
  scenarioContext.auto_account.timeZoneOffset = adminDetails.time_zone_offset;
  scenarioContext.staffs.push((await staffs_api.get_staffs(scenarioContext.auto_account.pivot_uid))[0]);
  scenarioContext.staffs[0].ssoToken = await accounts.get_sso_token(scenarioContext.staffs[0].id);
  return this;
}

function _generate_auto_account_details_from_template(subscription_package) {
  return {
    email: _generate_email(scenarioContext.auto_account_template.email),
    name: scenarioContext.auto_account_template.name,
    password: scenarioContext.auto_account_template.password,
    subscription_package: subscription_package || scenarioContext.auto_account_template.package,
  };
}

function _generate_email(email) {
  return email.replace(/\[seq\]/g, Date.now() + "" + Math.floor(Math.random() * 1000));
}

function _get_account_file_name() {
  return `./runtime/accounts/${globalContext.monitoring ? 'monitoring' : ''}/account-${globalContext.env}-${context.directory}.json`;
}


exports.create = create;
exports.create_if_needed = create_if_needed;
exports.save_auto_account = save_auto_account;
exports.delete_automatic_account = delete_automatic_account;
