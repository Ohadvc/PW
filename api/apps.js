const api = require('./api');
const envs = require('../runtime/envs');



async function delete_app(appCodeName) {
  return await api.admin_api({
    method: 'delete',
    path: `platform/v1/apps/${appCodeName}`,
  });
}

async function delete_purchasables(filters){
  let accountPurchasables = (await api.apigw_api({
    method: 'get',
    path: '/business/subscriptionsmng/v1/purchasables?' + filters,
    authorization: 'Admin ' + envs().admin_token
  })).data.purchasables;

  for (let index in accountPurchasables){
    console.log('Deleting created purchasable ' + accountPurchasables[index].item_uid);
    await api.apigw_api({
      method: 'delete',
      path: 'business/subscriptionsmng/v1/system/purchasables/' + accountPurchasables[index].uid,
      authorization: 'Admin ' + envs().admin_token
    });
  }
}



exports.delete_app = delete_app;
exports.delete_purchasables = delete_purchasables;