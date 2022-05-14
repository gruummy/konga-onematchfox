'use strict'

module.exports = {

  friendlyName: 'Get Admin Emails',
  description: 'Gets a list of administrator emails',
  inputs: {
    cb: {
      type: 'ref',
      description: 'Callback',
      required: true
    },
  },
  // TODO: Convert to async
  sync: true,
  fn: function (inputs, exits) {
    sails.models.user.find({
      admin: true
    }).exec(function (err, admins) {
      if (err) {
        inputs.cb(err) // TODO: Should be exits.error?
        return exits.error()
      }

      if (!admins.length) {
        cb([])
        return exits.success()
      }

      inputs.cb(null, admins.map(function (item) {
        return item.email;
      }));
      return exits.success()
    });
  },
};
