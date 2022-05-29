'use strict';

var _ = require('lodash');

/**
 * User.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/#!documentation/models
 */


module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
  tableName: "konga_users",
  primaryKey: 'id',
  attributes: {
    id: {
      type: 'number',
      unique: true,
      autoIncrement: true
    },

    username: {
      type: 'string',
      unique: true,
      required: true
    },

    email: {
      type: 'string',
      unique: true,
      required: true
      // isEmail: true, // TODO
    },

    firstName: {
      type: 'string'
    },

    lastName: {
      type: 'string'
    },

    admin: {
      type: 'boolean',
      defaultsTo: false
    },

    node_id: {
      type: 'string',
      defaultsTo: ''
    },

    active: {
      type: 'boolean',
      defaultsTo: false
    },

    activationToken: {
      type: 'string'
    },

    node: {
      model: 'kongnode'
    },

    // Passport configurations
    passports: {
      collection: 'Passport',
      via: 'user'
    },
  },

  afterDestroy: function (record, cb) {

    sails.log("User:afterDestroy:called => ", record);

    // Delete passports
    sails.models.passport.destroy({user: record.id})
      .exec(cb)

  },
});
