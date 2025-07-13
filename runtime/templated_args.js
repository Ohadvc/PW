const {scenarioContext} = require('./context');

// Support the following templates:
// Replace [seq] [seq1] [seq2] ... with random generated numbers. These numbers are kept consistent throughout the whole scenario
// Replace [scenarioContext.<str>] with value from 'scenarioContext' according to SUPPORTED_CONTEXT_ARGUMENTS

const SEQ_TEMPLATE = /\[seq\d*\]/g;
const CONTEXT_TEMPLATE = /\[context\.\w+\]/;

const SUPPORTED_CONTEXT_ARGUMENTS = {
  "automatic_account_email": "auto_account.email"
};

function getContextValue(str) {
  if (!SUPPORTED_CONTEXT_ARGUMENTS[str])
    throw `Unsupported context template '${str}'`;

  var res = context;
  SUPPORTED_CONTEXT_ARGUMENTS[str].split(".").forEach(key => {
    res = res[key];
  });

  return res;
}

function instantiateArg(seqMemory, str) {
  // Use "seq Memory" in order to keep the same number for each seq consistent throughout the whole scenario
  function generateSeqIfNeeded(match) {
    if (!seqMemory[match])
      seqMemory[match] = Math.floor(Math.random() * (99999 - 10000 + 1)) + 10000;

    return seqMemory[match];
  }

  if (str.search(SEQ_TEMPLATE) != -1)
    return str.replace(SEQ_TEMPLATE, generateSeqIfNeeded);

  if (str.search(CONTEXT_TEMPLATE) != -1)
    return getContextValue(str.split('.')[1].slice(0, -1));

  return str;
}

exports.instantiateArg = instantiateArg;