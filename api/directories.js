const api = require('./api');




function delete_directory(directory_uid) {
  return api.admin_api({
    method: 'delete',
    path: `directories/v1/directory/${directory_uid}`,
  });
}



exports.delete_directory = delete_directory;
