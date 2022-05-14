'use strict'

var webhook = require('@slack/client').IncomingWebhook;

module.exports = {

  friendlyName: 'Send Slack Notification',
  description: 'Sends a notification to Slack',
  inputs: {
    settings: {
      type: 'ref',
      description: 'Settings',
      required: true
    },
    message: {
      type: 'string',
      description: 'Message to send',
      required: true
    },
  },
  // TODO: Convert to async
  sync: true,
  fn: function (inputs, exits) {
    sails.log("Sending notification to slack", inputs.settings.data.integrations, inputs.message);

    var slack = _.find(inputs.settings.data.integrations, function (item) {
      return item.id === 'slack'
    })

    if (!slack || !slack.config.enabled) return;

    var field = _.find(slack.config.fields, function (item) {
      return item.id == 'slack_webhook_url'
    })

    var url = field ? field.value : "";

    var wh = new webhook(url);

    // Send notification to slack
    wh.send(inputs.message, function (err, header, statusCode, body) {
      if (err) {
        sails.log('Error:', err);
      } else {
        sails.log('Received', statusCode, 'from Slack');
      }
    });

    return exits.success() // TODO: Should this be something else?
  },
};