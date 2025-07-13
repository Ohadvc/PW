/*
 This is based on the json formatter from cucumber-js.
 It adds the attempt number to the scenario data.
 The reason for copying the code and not extending the original is that this formatter is in maintenance mode and won't have new features added to it
 */

const {Formatter} = require("@cucumber/cucumber");
const {getGherkinScenarioLocationMap, getGherkinStepMap, getGherkinScenarioMap, getGherkinExampleRuleMap} = require("@cucumber/cucumber/lib/formatter/helpers/gherkin_document_parser");
const {doesHaveValue, doesNotHaveValue} = require("@cucumber/cucumber/lib/value_checker");
const {parseStepArgument} = require("@cucumber/cucumber/lib/step_arguments");
const {getPickleStepMap, getStepKeyword, getScenarioDescription} = require("@cucumber/cucumber/lib/formatter/helpers/pickle_parser");
const {formatLocation} = require("@cucumber/cucumber/lib/formatter/helpers/location_helpers");
const {durationToNanoseconds} = require("@cucumber/cucumber/lib/formatter/helpers/duration_helpers");

class myjson_formatter extends Formatter {

  constructor(options) {
    super(options);
    options.eventBroadcaster.on('envelope', (envelope) => {
      if (doesHaveValue(envelope.testRunFinished)) {
        this.onTestRunFinished();
      }
    });
  }

  convertNameToId(obj) {
    return obj.name.replace(/ /g, '-').toLowerCase();
  }

  formatDataTable(dataTable) {
    return {
      rows: dataTable.rows.map((row) => ({
        cells: row.cells.map((x) => x.value),
      })),
    };
  }

  formatDocString(
    docString,
    gherkinStep
  ) {
    return {
      content: docString.content,
      line: gherkinStep.docString.location.line,
    };
  }

  formatStepArgument(
    stepArgument,
    gherkinStep
  ) {
    if (doesNotHaveValue(stepArgument)) {
      return [];
    }
    return [
      parseStepArgument (stepArgument, {
        dataTable: (dataTable) => this.formatDataTable(dataTable),
        docString: (docString) => this.formatDocString(docString, gherkinStep),
      }),
    ];
  }

  onTestRunFinished() {
    const groupedTestCaseAttempts = {};
    this.eventDataCollector
      .getTestCaseAttempts()
      .forEach((testCaseAttempt) => {
        if (!testCaseAttempt.willBeRetried) {
          const uri = testCaseAttempt.pickle.uri;
          if (doesNotHaveValue(groupedTestCaseAttempts[uri])) {
            groupedTestCaseAttempts[uri] = [];
          }
          groupedTestCaseAttempts[uri].push(testCaseAttempt);
        }
      });
    const features = Object.keys(groupedTestCaseAttempts).map((uri) => {
      const group = groupedTestCaseAttempts[uri];
      const {gherkinDocument} = group[0];
      const gherkinStepMap = getGherkinStepMap(gherkinDocument);
      const gherkinScenarioMap = getGherkinScenarioMap(gherkinDocument);
      const gherkinExampleRuleMap = getGherkinExampleRuleMap(gherkinDocument);
      const gherkinScenarioLocationMap =
        getGherkinScenarioLocationMap(gherkinDocument);
      const elements = group.map((testCaseAttempt) => {
        const {pickle} = testCaseAttempt;
        const pickleStepMap = getPickleStepMap(pickle);
        let isBeforeHook = true;
        const steps = testCaseAttempt.testCase.testSteps.map((testStep) => {
          isBeforeHook = isBeforeHook && !doesHaveValue(testStep.pickleStepId);
          return this.getStepData({
            isBeforeHook,
            gherkinStepMap,
            pickleStepMap,
            testStep,
            testStepAttachments: testCaseAttempt.stepAttachments[testStep.id],
            testStepResult: testCaseAttempt.stepResults[testStep.id],
          });
        });
        return this.getScenarioData({
          feature: gherkinDocument.feature,
          gherkinScenarioLocationMap,
          gherkinExampleRuleMap,
          gherkinScenarioMap,
          pickle,
          steps,
          attempt: testCaseAttempt.attempt,
        });
      });
      return this.getFeatureData({
        feature: gherkinDocument.feature,
        elements,
        uri,
      });
    });
    this.log(JSON.stringify(features, null, 2));
  }

  getFeatureData({
                   feature,
                   elements,
                   uri,
                 }) {
    return {
      description: feature.description,
      elements,
      id: this.convertNameToId(feature),
      line: feature.location.line,
      keyword: feature.keyword,
      name: feature.name,
      tags: this.getFeatureTags(feature),
      uri,
    };
  }

  getScenarioData({
                    feature,
                    gherkinScenarioLocationMap,
                    gherkinExampleRuleMap,
                    gherkinScenarioMap,
                    pickle,
                    steps,
                    attempt
                  }) {
    const description = getScenarioDescription({
      pickle,
      gherkinScenarioMap,
    });
    return {
      description,
      id: this.formatScenarioId({feature, pickle, gherkinExampleRuleMap}),
      keyword: gherkinScenarioMap[pickle.astNodeIds[0]].keyword,
      line: gherkinScenarioLocationMap[
        pickle.astNodeIds[pickle.astNodeIds.length - 1]].line,
      name: pickle.name,
      steps,
      tags: this.getScenarioTags({feature, pickle, gherkinScenarioMap}),
      type: 'scenario',
      attempt: attempt
    };
  }

  formatScenarioId({
                     feature,
                     pickle,
                     gherkinExampleRuleMap,
                   }) {
    let parts;
    const rule = gherkinExampleRuleMap[pickle.astNodeIds[0]];
    if (doesHaveValue(rule)) {
      parts = [feature, rule, pickle];
    } else {
      parts = [feature, pickle];
    }
    return parts.map((part) => this.convertNameToId(part)).join(';');
  }

  getStepData({
                isBeforeHook,
                gherkinStepMap,
                pickleStepMap,
                testStep,
                testStepAttachments,
                testStepResult,
              }) {
    const data = {};
    if (doesHaveValue(testStep.pickleStepId)) {
      const pickleStep = pickleStepMap[testStep.pickleStepId];
      data.arguments = this.formatStepArgument(
        pickleStep.argument,
        gherkinStepMap[pickleStep.astNodeIds[0]]
      );
      data.keyword = getStepKeyword({pickleStep, gherkinStepMap});
      data.line = gherkinStepMap[pickleStep.astNodeIds[0]].location.line;
      data.name = pickleStep.text;
    } else {
      data.keyword = isBeforeHook ? 'Before' : 'After';
      data.hidden = true;
    }
    if (
      doesHaveValue(testStep.stepDefinitionIds) &&
      testStep.stepDefinitionIds.length === 1
    ) {
      const stepDefinition = this.supportCodeLibrary.stepDefinitions.find(
        (s) => s.id === testStep.stepDefinitionIds[0]
      );
      data.match = {location: formatLocation(stepDefinition)};
    }

    const {message, status} = testStepResult;
    data.result = {
      status: status.toLowerCase(),
    };
    if (doesHaveValue(testStepResult.duration)) {
      data.result.duration = durationToNanoseconds(testStepResult.duration);
    }
    if (
      status === 'FAILED' &&
      doesHaveValue(message)
    ) {
      data.result.error_message = message;
    }
    if (testStepAttachments?.length > 0) {
      data.embeddings = testStepAttachments.map((attachment) => ({
        data:
          attachment.contentEncoding === 'IDENTITY'
            ? Buffer.from(attachment.body).toString('base64')
            : attachment.body,
        mime_type: attachment.mediaType,
      }));
    }
    return data;
  }

  getFeatureTags(feature) {
    return feature.tags.map((tagData) => ({
      name: tagData.name,
      line: tagData.location.line,
    }));
  }

  getScenarioTags({
                    feature,
                    pickle,
                    gherkinScenarioMap,
                  }) {
    const scenario = gherkinScenarioMap[pickle.astNodeIds[0]];

    return pickle.tags.map(
      (tagData) => this.getScenarioTag(tagData, feature, scenario));
  }

  getScenarioTag(
    tagData,
    feature,
    scenario
  ) {
    const byAstNodeId = (tag) =>
      tag.id === tagData.astNodeId;
    const flatten = (
      acc,
      val
    ) => acc.concat(val);

    const tag =
      feature.tags.find(byAstNodeId) ||
      scenario.tags.find(byAstNodeId) ||
      scenario.examples
        .map((e) => e.tags)
        .reduce(flatten, [])
        .find(byAstNodeId);

    return {
      name: tagData.name,
      line: tag?.location?.line,
    };
  }
}



module.exports = myjson_formatter;
