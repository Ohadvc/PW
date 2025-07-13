const accounts = require('../../../api/accounts');
const envs = require('../../../runtime/envs');
const {scenarioContext} = require('../../../runtime/context');
const {pagesPaths} = require('../../enums');
const Page = require('../../page');


class Layout extends Page {
  constructor() {
    super();
  }


  async loginBySso(staff = scenarioContext.staffs[0]) {
    if (!staff.id)
      staff.id = staff.uid;
    if (!staff.ssoToken)
      staff.ssoToken = await accounts.get_sso_token(staff.id);
    return await super.goto({
      url: `${envs().urls.apis.vcita_url}/v1/partners/sso/login?staff_uid=${staff.id}&sso_token=${staff.ssoToken}`
    });
  }

  async loginBySsoToPage(page) {
    const uid = scenarioContext.staffs[0].id;
    const ssoToken = scenarioContext.staffs[0].ssoToken;
    const pageURL = pagesPaths[page];
    return await super.goto({
      url: `${envs().urls.apis.vcita_url}/v1/partners/sso/login?staff_uid=${uid}&sso_token=${ssoToken}&redirect_to=${pageURL}`
    });
  }

}

module.exports = Layout;