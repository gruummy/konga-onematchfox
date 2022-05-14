'use strict'

var moment = require("moment");

module.exports = {

  friendlyName: 'Get time difference in minutes',
  description: 'Gets the difference between two times in minutes',
  inputs: {
    start: {
      type: 'ref',
      description: 'Start time',
      required: true
    },
    end: {
      type: 'ref',
      description: 'End time',
      required: false
    },
  },
  sync: true,
  fn: function (inputs, exits) {
    var duration = moment.duration(moment(inputs.start).diff(moment(inputs.end)));
    return exits.success(duration.asMinutes());
  },
};
