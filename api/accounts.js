const envs = require('../runtime/envs');
const api = require('./api');


let packageByID = {
  "Trial": 28,
  "Kickstart": 4,
  "Business": 10,
  "Platinum": 14,
};


async function create_automatic_account({email, name, password, country_name, time_zone, subscription_package}, feature_flags, denied_feature_flags = []) {
  let options = {
    email: email,
    business_name: name,
    password: password,
    directory_id: envs().directory_id,
    country_name: country_name,
    time_zone: time_zone,
    package_subscription_id: packageByID[subscription_package],
  };

  const resp = await api.admin_api({
    method: 'post',
    path: `/admin/users/`,
    data: {
      generate_api_token: true,
      options: JSON.stringify(options)
    }
  });

  await add_features_to_user(resp.user_id, feature_flags);
  await deny_features_to_user(resp.subscription_id, denied_feature_flags);

  return resp;
}

function add_features_to_user(user_id, feature_flags) {
  let features = feature_flags.join(',');
  return api.admin_api({
    method: 'post',
    path: `/admin/feature_flags/${user_id}/add_user_features`,
    data: { features: features }
  });
}

function deny_features_to_user(subscription_id, denied_feature_flags) {
  return Promise.all(denied_feature_flags.map(ff => api.admin_api({
    method: 'post',
    path: `/admin/feature_flags/${subscription_id}/blacklist_subscription_feature`,
    data: { feature_name: ff }
  })));
}

async function get_sso_token(staffUid) {
  let reply = await api.vcita_directory_api({
    method: 'get',
    path: `/v1/partners/sso/token?staff_uid=${staffUid}`,
  });
  return reply.sso_token;
}

function delete_account(id) {
  return api.admin_api({
    method: 'get',
    path: `/admin/users/${id}/delete_business`,
  });
}



exports.create_automatic_account = create_automatic_account;
exports.get_sso_token = get_sso_token;
exports.delete_account = delete_account;
