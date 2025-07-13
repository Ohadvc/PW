const api = require('./api');


async function delete_feature_flag(feature_flag_id, operatorToken) {
  return await api.operator_api({
    method: 'delete',
    path: `operator_api/v1/features/${feature_flag_id}`,
    authorization: operatorToken
  });
}


exports.delete_feature_flag = delete_feature_flag;
