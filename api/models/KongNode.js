'use strict';

var _ = require('lodash');
var HealthCheckEvents = require("../events/node-health-checks")

/**
 * KongNode.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/#!documentation/models
 */
module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
  tableName: "konga_kong_nodes",
  primaryKey: 'id',
  attributes: {
    id: {
      type: 'number',
      unique: true,
      autoIncrement: true
    },
    name: {
      type: 'string',
      required: true
    },

    type: {
      type: 'string',
      isIn: ['default', 'key_auth', 'jwt', 'basic_auth'],
      defaultsTo: 'default'
    },

    kong_admin_url: {
      type: 'string',
      required: true
    },

    // netdata_connection: {
    //   model: 'netdataconnection'
    // },

    netdata_url: {
      type: 'string'
    },

    kong_api_key: {
      type: 'string',
      defaultsTo: ''
    },

    /**
     * JWT
     */
    jwt_algorithm: {
      type: 'string',
      isIn: ['HS256', 'RS256'],
      defaultsTo: 'HS256'
    },

    jwt_key: {
      type: 'string'
    },

    jwt_secret: {
      type: 'string'
    },

    /**
     * Basic auth
     */
    username: {
      type: 'string',
      defaultsTo: ''
    },
    password: {
      type: 'string',
      defaultsTo: ''
    },

    kong_version: {
      type: 'string',
      defaultsTo: '0-10-x'
    },
    health_checks: {
      type: 'boolean',
      defaultsTo: false
    },
    health_check_details: {
      type: 'json'
    },
    active: {
      type: 'boolean',
      defaultsTo: false
    }
  },

  afterDestroy: function (record, cb) {

    sails.log("KongNode:afterDestroy:called => ", record);

    // Stop health checks
    HealthCheckEvents.emit('health_checks.stop', record);

    cb();

  },

  afterUpdate: function (record, cb) {

    sails.log("KongNode:afterUpdate:called => ", record)
    sails.log("KongNode:afterUpdate:health_checks", record.health_checks)

    // Manage toggle health checks
    if (record.health_checks) {
      // Send event to begin health checks for the updated node
      sails.log("KongNode:afterUpdate:emit health_checks.start")
      HealthCheckEvents.emit('health_checks.start', record);
    } else {
      // Send event to stop health checks for the updated node
      sails.log("KongNode:afterUpdate:emit health_checks.stop")
      HealthCheckEvents.emit('health_checks.stop', record);
    }

    cb()
  },
});
