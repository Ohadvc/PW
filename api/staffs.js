const api = require('./api');




async function get_staffs(pivot_uid, status="all") {
  let urlParams = `?status=${status}`;
  let staffs = await api.directory_api( {
    method: 'get',
    path: `/platform/v1/businesses/${pivot_uid}/staffs${urlParams}`
  });
  return staffs.data.staff;
}




async function get_V2_staffs() {
  return await api.account_api({
    method: 'get',
    path: '/v2/staffs_frontage/',
  });
}

exports.get_staffs = get_staffs;
exports.get_V2_staffs = get_V2_staffs;
