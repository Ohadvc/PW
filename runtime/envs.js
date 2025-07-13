const {globalContext} = require('./global_context');
const {scenarioContext} = require('./context');
const format = require("string-template");

let feature_env = null;
const feature_env_template = {
  directories: {
    recurly: {
      urls: {
        env: 'https://vcita-{name}.external.int-eks.vchost.co',
        operator: 'https://operator-portal-{name}.external.int-eks.vchost.co',
        vitrage: 'https://vitrage-{name}.external.int-eks.vchost.co',
        auth: 'https://vcita:staging@vcita-{name}.external.int-eks.vchost.co/signup',
        frontage: 'https://frontage-{name}.external.int-eks.vchost.co',
        hook: 'https://hook-{name}.external.int-eks.vchost.co',
        apis: {
          core_url: 'https://core-{name}.external.int-eks.vchost.co',
          vcita_url: 'https://vcita-{name}.external.int-eks.vchost.co',
          apigw_url: 'https://apigw-{name}.external.int-eks.vchost.co'
        }
      },
      directory_token: 'ff333ad7960d32e873d48d5de772f826',
      directory_id: 19,
      directory_uid: "kmy47p5x88kqlv6f",
      admin_token: 'kjh7tdewtfvdewolmmd'
    },
    star: {
      urls: {
        env: 'https://vcita-{name}.external.int-eks.vchost.co',
        operator: 'https://operator-portal-{name}.external.int-eks.vchost.co',
        vitrage: 'https://vitrage-{name}.external.int-eks.vchost.co',
        auth: 'https://vcita:staging@vcita-{name}.external.int-eks.vchost.co/signup',
        frontage: 'https://frontage-{name}.external.int-eks.vchost.co',
        hook: 'https://hook-{name}.external.int-eks.vchost.co',
        apis: {
          core_url: 'https://core-{name}.external.int-eks.vchost.co',
          vcita_url: 'https://vcita-{name}.external.int-eks.vchost.co',
          apigw_url: 'https://apigw-{name}.external.int-eks.vchost.co'
        }
      },
      directory_token: '2550383eac49364b6d7b844e8391531c1628347fb0be41f5dd550955f2a14830',
      directory_id: 18,
      directory_uid: "5tf7fae31qas3y23",
      directory_email: 'test1+auto.thryv@vmeetme.com',
      admin_token: 'kjh7tdewtfvdewolmmd'
    },
    wl: {
      urls: {
        env: 'https://vcita-{name}.external.int-eks.vchost.co',
        operator: 'https://operator-portal-{name}.external.int-eks.vchost.co',
        vitrage: 'https://vitrage-{name}.external.int-eks.vchost.co',
        auth: 'https://vcita:staging@vcita-{name}.external.int-eks.vchost.co/signup',
        frontage: 'https://frontage-{name}.external.int-eks.vchost.co',
        hook: 'https://hook-{name}.external.int-eks.vchost.co',
        apis: {
          core_url: 'https://core-{name}.external.int-eks.vchost.co',
          vcita_url: 'https://vcita-{name}.external.int-eks.vchost.co',
          apigw_url: 'https://apigw-{name}.external.int-eks.vchost.co'
        }
      },
      directory_token: 'bfc7a5a7c722650345e3259368360930',
      directory_id: 15,
      directory_uid: "4umu6pzkmmiwgdr7",
      directory_email: 'test1+auto.wl@vmeetme.com',
      admin_token: 'kjh7tdewtfvdewolmmd',
    }
  }
};

const envs = {
  integration: {
    directories: {
      recurly: {
        urls: {
          env: 'https://www.meet2know.com',
          operator: 'https://operator.meet2know.com',
          vitrage: 'https://live.meet2know.com',
          auth: 'https://vcita:staging@www.meet2know.com/signup',
          frontage: 'https://app.meet2know.com',
          hook: 'https://hook.meet2know.com',
          wl_domain: '.vmeetme.com',
          wl_auth: 'vcita:staging@',
          apis: {
            core_url: 'https://api2.meet2know.com',
            vcita_url: 'https://api.meet2know.com',
            mock_communication_url: 'https://mock-communication-app-integration.external.int-eks.vchost.co',
            apigw_url: 'https://apigw-integration.external.int-eks.vchost.co'
          }
        },
        directory_token: 'ff333ad7960d32e873d48d5de772f826',
        directory_id: 970,
        directory_uid: "kmy47p5x88kqlv6f",
        admin_token: 'kjh7tdewtfvdewolmmd',
      },
      recurlyManual: {
        urls: {
          env: 'https://www.meet2know.com',
          operator: 'https://operator.meet2know.com',
          vitrage: 'https://live.meet2know.com',
          auth: 'https://vcita:staging@www.meet2know.com/signup',
          frontage: 'https://app.meet2know.com',
          hook: 'https://hook.meet2know.com',
          wl_domain: '.vmeetme.com',
          wl_auth: 'vcita:staging@',
          apis: {
            core_url: 'https://api2.meet2know.com',
            vcita_url: 'https://api.meet2know.com',
            mock_communication_url: 'https://mock-communication-app-integration.external.int-eks.vchost.co',
            apigw_url: 'https://apigw-integration.external.int-eks.vchost.co'
          }
        },
        directory_token: '2d9ad8b578631ff9f4cd14bfb72f3d523eb3d4809bbf220702fc5e2511758369',
        directory_id: 141174,
        directory_uid: "ts1akobv17d2cj8t",
        admin_token: 'kjh7tdewtfvdewolmmd'
      },
      star: {
        urls: {
          env: 'https://zink.vchita.com',
          operator: 'https://operator.meet2know.com',
          vitrage: 'https://live.meet2know.com',
          auth: 'https://vcita:staging@zink.vchita.com/signup',
          frontage: 'https://zink.vchita.com',
          wl_domain: '.vmeetme.com',
          wl_auth: 'vcita:staging@',
          apis: {
            core_url: 'https://api2.meet2know.com',
            vcita_url: 'https://api.meet2know.com',
            mock_communication_url: 'https://mock-communication-app-integration.external.int-eks.vchost.co',
            apigw_url: 'https://apigw-integration.external.int-eks.vchost.co'
          }
        },
        directory_token: 'fb131e9d9b924f58f3e5da25b68f0bde',
        directory_id: 1048,
        directory_uid: "ndn7w7bzs0uwzn32",
        directory_email: 'yael+zinko@vmeetme.com',
        admin_token: 'kjh7tdewtfvdewolmmd',
      },
      wl: {
        urls: {
          env: 'https://automation-wl.vmeetme.com',
          operator: 'https://automation-wl.vmeetme.com/management',
          vitrage: 'https://automation-wl.vmeetme.com/',
          auth: 'https://vcita:staging@automation-wl.vmeetme.com/signup',
          frontage: 'https://automation-wl.vmeetme.com',
          wl_domain: '.vmeetme.com',
          wl_auth: 'vcita:staging@',
          apis: {
            core_url: 'https://api2.meet2know.com',
            vcita_url: 'https://api.meet2know.com',
            mock_communication_url: 'https://mock-communication-app-integration.external.int-eks.vchost.co',
            apigw_url: 'https://apigw-integration.external.int-eks.vchost.co'
          }
        },
        directory_token: 'bfc7a5a7c722650345e3259368360930',
        directory_id: 959,
        directory_uid: "4umu6pzkmmiwgdr7",
        directory_email: 'test1+auto.wl@vmeetme.com',
        admin_token: 'kjh7tdewtfvdewolmmd',
      }
    },
    apps: {
      recurlybilling: {
        webhooks: {
          site: 'automation',
          auth: {
            username: 'e7f567c52c67619c8e1becc0fded3276f56c382316cf17c8c514972d0ce8ec17',
            password: '0cdc4fb674e253d260548af24122ec79be7aa6bdc2df3d53deeb73aa7af22722'
          }
        }
      },
      automation_app: {
        service_id: 'ee66539a332462b3218a903f8f4c473b7e60396126b9ccf9792ee536162e7cbb',
        service_secret: 'b79d63ca2eec7eefc6673dad833edf59575c341fdbb5a287595c0949b603ee32'
      },
      core_internal_app: {
        service_id: '211b207b230f77065a8e42d422270535cf3310368c0e39e11b88ad2f3bb1d56c',
        service_secret: 'bcba9f904cbee07e8cf40da619977cc9cffb3fd520ee2cf6e77e575c86e8ab11'
      }
    }
  },
  production: {
    directories: {
      recurly: {
        urls: {
          env: 'https://www.vcita.com',
          operator: 'https://operator.vcita.com',
          vitrage: 'https://live.vcita.com',
          auth: null,
          frontage: 'https://app.vcita.com',
          hook: 'https://hook.vcita.com',
          wl_domain: '.myclients.io',
          apis: {
            core_url: 'https://api2.vcita.com',
            vcita_url: 'https://api.vcita.com',
            mock_communication_url: 'https://mock-communication-app-production.external.prod-eks.vchost.co',
            apigw_url: 'https://apigw-production.external.prod-eks.vchost.co'
          }
        },
        directory_token: '5e9a233cd00e628e57f0adc3a97bcb623aee75d0999557a3fbf9e040eeec753e',
        directory_id: 16403,
        admin_token: 'kjh7tdewtfvdewolmmd'
      },
      star: {
        urls: {
          env: 'https://zinko.myclients.io',
          operator: 'https://operator.vcita.com',
          vitrage: 'https://live.vcita.com',
          auth: null,
          frontage: 'https://zinko.myclients.io',
          wl_domain: '.myclients.io',
          apis: {
            core_url: 'https://api2.vcita.com',
            vcita_url: 'https://api.vcita.com',
            mock_communication_url: 'https://mock-communication-app-production.external.prod-eks.vchost.co',
            apigw_url: 'https://apigw-production.external.prod-eks.vchost.co'
          }
        },
        directory_token: 'e71be6f8fc2031184829d4793f0c9ede1208e1ff0acdc5b25eebb05a9810de4b',
        directory_id: 15615,
        admin_token: 'kjh7tdewtfvdewolmmd'
      },
      // sales directory used for testing marketing scenario using sales account on production
      sales: {
        urls: {
          env: 'https://www.vcita.com',
          operator: 'https://operator.vcita.com',
          vitrage: 'https://live.vcita.com',
          auth: null,
          frontage: 'https://app.vcita.com',
          hook: 'https://hook.vcita.com',
          apis: {
            core_url: 'https://api2.vcita.com',
            vcita_url: 'https://api.vcita.com',
            mock_communication_url: 'https://mock-communication-app-production.external.prod-eks.vchost.co',
            apigw_url: 'https://apigw-production.external.prod-eks.vchost.co'
          }
        },
        directory_token: '437dbb44f439c3a1be3ca3948e2988f52f045480f1a9038eb7e5b40ed1cfea19',
        directory_id: 8083,
        admin_token: 'kjh7tdewtfvdewolmmd'
      }
    }
  },
  dev: {
    directories: {
      recurly: {
        urls: {
          env: 'http://www.dev-vcita.me:3000',
          operator: 'http://localhost:2026',
          vitrage: 'https://live.meet2know.com:7300',
          auth: null,
          frontage: 'http://app.dev-vcita.me:7200',
          clientPortal: 'http://localhost:8080',
          wl_domain: '.myclients.me',
          apis: {
            core_url: 'http://api2.dev-vcita.me:7100',
            vcita_url: 'http://api.dev-vcita.me:3000',
            mock_communication_url: 'http://localhost:8999'
          }
        },
        directory_token: '204d77f206d0023a130dc5361052501f',
        directory_id: 1,
        admin_token: 'kjh7tdewtfvdewolmmd'
      }
    }
  }
};

function getDirectoryByName(directories, name) {
  if (!directories[name])
    throw Error(`Directory ${name} is not defined for this environment (${[globalContext.env]})`);

  return directories[name];
}

function getEnvDetails() {
  if (envs[globalContext.env])
    return envs[globalContext.env];

  if (!feature_env)
    feature_env = JSON.parse(format(JSON.stringify(feature_env_template), {name: globalContext.env}));

  return feature_env;
}

function env(directory = scenarioContext.directory) {
  return getDirectoryByName(getEnvDetails().directories, directory);
}

function apps() {
  return envs[globalContext.env].apps;
}

module.exports = env;
module.exports.apps = apps;