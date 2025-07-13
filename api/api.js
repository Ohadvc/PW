const { v4: uuidv4 } = require('uuid');
const axios = require('axios').default;
const {scenarioContext} = require('../runtime/context');
const {globalContext} = require('../runtime/global_context');
const envs = require('../runtime/envs');

async function http_request(method, url, path, data, authorization, headers=new Map()) {
  const req_trace_id = `${globalContext.trace_id_str}_${uuidv4()}`;
  try {
    let req = {
      method: method,
      baseURL: url,
      url: path,
      timeout: globalContext.operation_timeout,
      headers: { 'X-Amzn-Trace-Id': req_trace_id }
    };

    if (data)
      req['data'] = data;

    if (authorization)
      req.headers['Authorization'] = authorization;

    headers.forEach((value, key) => req.headers[key] = value);

    const resp = await axios(req);
    return resp.data;
  } catch (err) {
    throw _parse_error(err, req_trace_id, url, path);
  }
}

async function admin_api({method, path, data}) {
  return await http_request(method, envs().urls.apis.core_url, path, data, `Admin ${envs().admin_token}`);
}

async function directory_api({method, path, data, url, authorization = `Token ${envs().directory_token}`}) {
  return await http_request(method, url ? url : envs().urls.apis.core_url, path, data, authorization);
}

async function vcita_directory_api({method, path, data}) {
  return await http_request(method, envs().urls.apis.vcita_url, path, data, `Token token="${envs().directory_token}"`);
}

async function account_api({method, path, data, url}) {
  const token = scenarioContext.auto_account?.api_token || scenarioContext.fixed_account.api_token;
  return await http_request(method, url ? url : envs().urls.apis.core_url, path, data, `Bearer ${token}`);
}

async function apigw_api({method, path, data, authorization = scenarioContext.auto_account?.api_token}) {
  let sendAuthorization = isAdmin(authorization) ? authorization : `Bearer ${authorization}`;
  return await http_request(method, envs().urls.apis.apigw_url, path, data, sendAuthorization);
}

async function operator_api({method, path, data, authorization}) {
  return await http_request(method, envs().urls.apis.core_url, path, data, authorization);
}


function _parse_error(err, req_trace_id, req_base_url, req_path) {
  const requestURL = new URL(req_path, req_base_url).href;
  if (!err.response)
    return {
      error: err.message,
      code: err.code,
      requestURL,
      trace_id: req_trace_id
    };

  return {
    status: err.response.status,
    statusText: err.response.statusText,
    details: {
      status: err.response.data.status,
      message: err.response.data.message || err.response.data.errors?.[0]?.message,
      errors: err.response.data.error || err.response.data.errors?.[0] || err.response.data.data || JSON.stringify(err.response.data.errors),
      requestURL,
      trace_id: req_trace_id
    }
  };
}


exports.http_request = http_request;

exports.admin_api = admin_api;
exports.directory_api = directory_api;
exports.vcita_directory_api = vcita_directory_api;
exports.account_api = account_api;
exports.apigw_api = apigw_api;
exports.operator_api = operator_api;

