const {
    setWorldConstructor,
    setDefinitionFunctionWrapper,
    setDefaultTimeout,
    Before,
    After,
    Status
} = require('@cucumber/cucumber');

const {scenarioContext, setScenarioContextDefaults} = require('./context');
const {globalContext, setGlobalContext} = require('./global_context');
const {selectors, Browser, chromium, chrome, Page, test} = require('@playwright/test');
// const browser = require('./browser');
const {cleanUp} = require('./clean_up');
const templated_args = require('./templated_args');
// import { test } from '@playwright/test';

let browser = null;
let pwContext = null;

// let page = Page;

function getScenarioID(scenario) {
    return scenario.pickle.id;
}

setDefaultTimeout(globalContext.step_timeout);

function CustomWorld({attach, parameters}) {
    setGlobalContext(parameters);
    // this.attach = attach;
}

function isDirectoryTag(tag) {
    return tag.name.startsWith('@DIR:');
}

function getDirectoryFromTags(tags) {
    const directoryTag = tags.find(isDirectoryTag);
    if (!directoryTag)
        return null;

    return directoryTag.name.substring(5);
}

function setDirectoryFromTags(tags) {
    const dir = getDirectoryFromTags(tags);

    if (dir)
        scenarioContext.directory = dir;
}

function isMobileTag(tag) {
    return tag.name === '@mobile_web';
}

function setAsMobileWeb(tags) {
    scenarioContext.mobile_web = Boolean(tags.find(isMobileTag));
}

function shouldSkip(scenario) {
    if (scenario.gherkinDocument.uri.startsWith('features') && globalContext.monitoring) {
        console.error("Skipping scenarios from 'features' folder when monitoring mode enabled");
        return true;
    } else if (scenario.gherkinDocument.uri.startsWith('monitoring') && !globalContext.monitoring) {
        console.error("Skipping scenarios from 'monitoring' folder when monitoring mode disabled");
        return true;
    }
}

function setScenarioAttemptNumber(scenario) {
    const id = getScenarioID(scenario);
    if (globalContext.current_scenario === id)
        globalContext.current_scenario_attempt_number++;
    else
        globalContext.current_scenario_attempt_number = 1;
    globalContext.current_scenario = id;
}


Before(async function (scenario) {
    if (shouldSkip(scenario))
        return 'skipped';

    setScenarioAttemptNumber(scenario);

    // before tags
    setScenarioContextDefaults(globalContext);

    setDirectoryFromTags(scenario.pickle.tags);

    setAsMobileWeb(scenario.pickle.tags);

    this.seqMemory = {};
    await selectors.setTestIdAttribute('data-qa');


});

async function getPwPage() {
    if (scenarioContext.pages.length > 0)
        return scenarioContext.pages.at(-1);
    browser = await chromium.launch({headless: false});
    pwContext = await browser.newContext();
    const page = await pwContext.newPage();
    const frame = page.mainFrame();
    scenarioContext.pwContext = pwContext;
    scenarioContext.pages = [page];
    scenarioContext.firstFrame = frame;
    return page

    // return pwContext.newPage();

    // browser.setDefaultTimeout(40000)


}

After(async function (scenario) {

    if (scenario.result.status == Status.SKIPPED)
        return;

    // const scenario_id = `${globalContext.current_scenario}-${globalContext.current_scenario_attempt_number}`;

    const scenarioFailed = scenario.result.status === Status.FAILED;
    // if (scenarioFailed) {
    // if (scenarioContext.auto_account) {
    //   console.log(`failed on account:`, {...scenarioContext.auto_account});
    //   this.attach('account details :' + JSON.stringify(scenarioContext.auto_account), 'text/plain');
    // }
    // if (scenarioContext.screenshots.length > 0 )
    //   scenarioContext.screenshots.forEach(screenshot => {
    //     this.attach(screenshot, 'base64:image/png');
    //   });
    //   const screenshot = await browser.screenshot(scenario_id);
    //   if (screenshot)
    //     this.attach(screenshot, 'base64:image/png');
    // }
    await cleanUp(scenarioFailed);
    await browser.close();

    // Teardown browser
    // await browser.destroy(scenario_id);
});

setWorldConstructor(CustomWorld);

// Create new datatable with all [seq] [seq1] [seq2] ... replaced with random generated numbers
// Use "seq Memory" in order to keep the same number for each seq consistent throughout the whole scenario
function instantiateTemplatedDatatable(seqMemory, datatable) {
    const gherkinDataWithSeqReplaced = {
        rows: datatable.raw().map(row => {
            return {
                cells: row.map(cell => {
                    return {
                        value: templated_args.instantiateArg(seqMemory, cell)
                    };
                })
            };
        })
    };

    return new datatable.constructor(gherkinDataWithSeqReplaced);
}

function instantiateTemplatedArguments(seqMemory, args) {
    var res = [];

    for (var arg of args) {
        if (arg == null) {
            res.push(arg);
            continue;
        }

        switch (arg.constructor.name) {
            case 'String':
                res.push(templated_args.instantiateArg(seqMemory, arg));
                break;
            case 'DataTable':
                res.push(instantiateTemplatedDatatable(seqMemory, arg));
                break;
            default:
                res.push(arg);
        }
    }

    return res;
}

// Add support for specifying [seq] in steps string and datatable arguments
setDefinitionFunctionWrapper(function (fn) {
    return async function () {
        await fn.apply(this, instantiateTemplatedArguments(this.seqMemory, arguments));
    };
});


// exports.page = page;
exports.browser = browser;
exports.getPwPage = getPwPage;
exports.pwContext = pwContext;
