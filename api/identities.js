const api = require('./api');


async function delete_identity(operatorToken, identity_uid) {
  return await api.operator_api({
    method: 'get',
    path: `operator_api/v1/content_manager/${identity_uid}/delete_identity`,
    authorization: operatorToken
  });
}


exports.delete_identity = delete_identity;
