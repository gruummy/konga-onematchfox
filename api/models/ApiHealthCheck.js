'use strict';

var _ = require('lodash');
var HealthCheckEvents = require("../events/api-health-checks")

/**
 * ApiHealthCheck.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/#!documentation/models
 */
module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
  tableName : "konga_api_health_checks",
  primaryKey: 'id',
  attributes: {
    id : {
      type: 'number',
      unique: true,
      autoIncrement : true
    },

    api_id : {
      type : "string",
      required : true,
      unique: true
    },

    api : {
      type : 'json'
    },

    health_check_endpoint : {
      type : "string"
    },

    notification_endpoint : {
      type : "string",
    },

    active : {
      type : 'boolean',
      defaultsTo : false
    },

    data : {
      type : 'json'
    }
  },


  afterUpdate: function (record, cb) {

    sails.log("ApiHealthCheck:afterUpdate:called()")
    sails.log("ApiHealthCheck:afterUpdate:health_checks",record)

    // Manage toggle health checks
    if(record.active) {
      // Send event to begin health checks for the updated node
      sails.log("ApiHealthCheck:afterUpdate:emit api.health_checks.start")
      HealthCheckEvents.emit('api.health_checks.start',record);
    }else{
      // Send event to stop health checks for the updated node
      sails.log("ApiHealthCheck:afterUpdate:emit api.health_checks.stop")
      HealthCheckEvents.emit('api.health_checks.stop',record);
    }


    cb()
  },
});
