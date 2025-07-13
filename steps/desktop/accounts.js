const {Given} = require('@cucumber/cucumber');
const auto_account = require('../../runtime/auto_account');
const Layout = require('../../pages/desktop/./backOffice/layout');


Given(/^user creates account$/, async function () {
  await auto_account.create_if_needed();
});

Given(/^user creates account with FF$/, async function (table) {
  const feature_flags = [].concat.apply([], table.raw());
  await auto_account.create_if_needed(feature_flags);
});

Given(/^user creates account with parameters and feature flags$/, async function (table) {
  let feature_flags = [], feature_flags_to_add = table.hashes()[0]?.feature_flags;
  if (feature_flags_to_add) {
    feature_flags = feature_flags.concat(feature_flags_to_add.split(','));
  }
  await auto_account.create_if_needed(feature_flags, table.hashes()[0]);
});


Given(/^user create account and login via API$/, async function () {
  await auto_account.create_if_needed();
  await new Layout().loginBySso();
});


Given(/^user create account and login to "(.*)" page via API$/, async function (page) {
  await auto_account.create_if_needed();
  await new Layout().loginBySsoToPage(page);
});