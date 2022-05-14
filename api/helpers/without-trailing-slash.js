'use strict'

module.exports = {

  friendlyName: 'Without Trailing Slash',
  description: 'Strips trailing / from the given string',
  inputs: {
    str: {
      type: 'string',
      description: 'String',
      required: false
    }
  },
  sync: true,
  fn: function (inputs, exits) {
    if (!inputs.str) return exits.success(inputs.str);
    return exits.success(inputs.str.replace(/\/$/, ""));
  },
};