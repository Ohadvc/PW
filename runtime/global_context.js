const fs = require("fs");

let globalContext = {
  env: 'integration',
  default_directory: 'recurly',

  docker: fs.existsSync('/.dockerenv'),

  monitoring: false,
  existing: false,
  headless: false,
  retries: 0,

  mobile_web: false,

  trace_id_str: null,
  jenkins: null,
  resources_path: `${process.cwd()}/runtime/resources`,

  current_scenario: null,
  current_scenario_attempt_number: 1,

  step_timeout: 120 * 1000,
  operation_timeout: 40 * 1000
};

function setGlobalContext(other) {
  globalContext.monitoring = other.monitoring;
  globalContext.env = other.env;
  globalContext.default_directory = other.default_directory;
  globalContext.existing = other.existing;
  globalContext.retries = other.retries;
  globalContext.trace_id_str = other.trace_id_str;
  globalContext.jenkins = other.jenkins;
  globalContext.headless = other.headless;
}

exports.setGlobalContext = setGlobalContext;
exports.globalContext = globalContext;