const api = require('./api');

async function create_client(client) {
  let response = (await api.account_api({
    method: 'post',
    path: '/platform/v1/clients',
    data: {...client, source_name: 'automation'}
  })).data;
  return {
    token: response.token,
    name: `${response.client.first_name} ${response.client.last_name}`,
    ...response.client
  };
}

function delete_client(client_id) {
  return api.account_api({
    method: 'delete',
    path: `/platform/v1/clients/${client_id}`
  });
}


exports.create_client = create_client;
exports.delete_client = delete_client;