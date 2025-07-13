const { program } = require('commander');
const VError = require('verror');
const chalk = require('chalk');
const { v4: uuidv4 } = require('uuid');
const {globalContext, setGlobalContext} = require('./runtime/global_context');
const {setScenarioContextDefaults} = require('./runtime/context');
const envs = require('./runtime/envs');
const { runCucumber, loadConfiguration } = require('@cucumber/cucumber/api');
const {cleanUp} = require('./runtime/clean_up');
const trace_id_str = `#vUC5wTG98Hq5=BW+D_${uuidv4()}`;
const auto_accounts = require('./runtime/auto_account');
const api = require('./api/api');


function exitWithError(error) {
  console.error(VError.fullStack(error)); // eslint-disable-line no-console
  process.exit(1);
}

function build_cucumber_args(options) {
  let args = [
    '-r', 'steps/',
    '-r', 'runtime/world.js',
    '--parallel', `${options.parallel}`,
    '--retry', `${options.retries}`,
    '--no-strict',
    '-f', '@cucumber/pretty-formatter',
    '-f' ,'json:reports/cucumber-report.json',
    '-f' ,'html:reports/cucumber-report.html',
    // '-f', './runtime/formatters/myjson_formatter.js:reports/cucumber-report.myjson',
    '--format-options', '{"colorsEnabled":true}',
    '--tags', 'not @wip',
    '--world-parameters',
    `${JSON.stringify(globalContext)}`
  ];

  if (options.tags) {
    args.push('-t');
    args.push(`${options.tags}`);
  }
  if (options.alert) {
    args.push('-f');
    args.push('./runtime/formatters/opsgenie_formatter.js:/dev/null');
  }
  if (options.metrics) {
    args.push('-f');
    args.push('./runtime/formatters/prometheus_formatter.js:/dev/null');
  }
  if (options.failFast) {
    args.push('--fail-fast');
  }
  args.push(...program.args);

  return args;
}

async function run_cucumber(args) {
  process.on('SIGINT', graceful_shutdown);
  process.on('SIGTERM', graceful_shutdown);

  async function graceful_shutdown() {
    console.log('\n', 'Manually terminated by user');
    await cleanUp();
    process.exit(0);
  }

  let result;
  try {
    const { runConfiguration } = await loadConfiguration({provided: args});
    result = await runCucumber(runConfiguration);
  } catch (error) {
    exitWithError(error);
  }

  const exitCode = result.success ? 0 : 1;
  if (result.shouldExitImmediately) {
    process.exit(exitCode);
  } else {
    process.exitCode = exitCode;
  }
}

function parse_arguments() {
  program
    .option('--env <name>', 'environment to use integration, production, dev or <feature-env>', 'integration')
    // .option('--profile <name>', 'to run cucumber by playwright', 'cucumber')
    .option('-d, --default_directory <name>', 'set default directory to use', 'recurly')
    .option('--existing', 'use existing account', false)
    .option('-t, --tags <string>', 'filter by tags')
    .option('-c, --create-only', 'only create automatic account', false)
    .option('-p, --parallel <num_of_workers>', 'run scenarios in parallel', 0)
    .option('-r, --retries <num_of_retries>', 'retry failed tests', 0)
    .option('-m, --monitoring', "monitoring mode. This mode allows choosing 'production' env", false)
    .option('-a, --alert', "alert to opsgenie on failures", false)
    .option('--fail-fast', "abort the run on first failure", false)
    .option('--headless', 'run browser in headless mode', false)
    .option('-j, --jenkins <job-url>', 'used for example when sending alerts to opsgenie')
    .option('--metrics', 'send scenario metrics to prometheus')
    .option('-ci --cicd_options', 'set options as in cicd: headless, retries=2, not @m2k and not @unstable')
    .usage("[options] [feature file/folder]...");
  program.parse();
  const options = program.opts();
  
  if (options.env === 'production' && !options.monitoring) {
    console.error("'production' env can be used only in monitoring mode");
    process.exit(1);
  }

  if (options.monitoring && !options.existing) {
    console.error("Monitoring mode is allowed with existing account only");
    process.exit(1);
  }

  if (options.cicd_options) {
    options.tags = 'not @m2k and not @unstable';
    options.retries = '2';
    options.headless = 'true';
  }

  return options;
}

async function verify_env() {
  let url = envs(globalContext.default_directory).urls.apis.core_url;
  let auth = `Token ${envs(globalContext.default_directory).directory_token}`;
  try {
    await api.http_request('get', url, 'platform/v1/apps', null, auth);
  } catch (e) {
    console.log(`Couldn't verify environment '${globalContext.env}'. Are you sure the name is correct?`);
    console.log(`Got this error:`);
    console.log(e);
    process.exit(1);
  }
  return console.log(globalContext.monitoring? 'Monitoring': 'Testing', `on env:${chalk.cyan(globalContext.env)} Trace-ID:${chalk.cyan(globalContext.trace_id_str)} `);
}

async function createAccountAndExit() {
  setScenarioContextDefaults(globalContext);
  await auto_accounts.create();
  await auto_accounts.save_auto_account();
  process.exit(1);
}

async function main() {
  const options = parse_arguments();
  setGlobalContext({...options, trace_id_str});
  await verify_env();
  console.log("verified env");

  if (options.createOnly)
    await createAccountAndExit();
  else
    await run_cucumber(build_cucumber_args(options));
}

main();

