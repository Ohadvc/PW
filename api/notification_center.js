const api = require('./api');


async function delete_notification_metadata(notification_code_name, authorizationToken) {
  if (!authorizationToken) return;
  return await api.apigw_api({
    method: 'delete',
    path: `/business/notificationscenter/v1/notificationsmetadata/${notification_code_name}`,
    authorization: authorizationToken
  });
}


exports.delete_notification_metadata = delete_notification_metadata;
