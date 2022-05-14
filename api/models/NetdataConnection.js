'use strict';

var _ = require('lodash');

/**
 * KongNode.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/#!documentation/models
 */
module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
  tableName: "konga_netdata_connections",
  primaryKey: 'id',
  attributes: {
    id: {
      type: 'number',
      unique: true,
      autoIncrement: true
    },
    // name: {
    //   type: 'string',
    //   required: true,
    //   unique: true
    // },

    apiId: {
      type: 'string',
      required: true
    },

    url: {
      type: 'string',
      required: true
    }
  }
});