'use strict';

var _ = require('lodash');
var Scheduler = require("../services/SnapshotsScheduler");

module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
    tableName: "konga_kong_snapshot_schedules",
    primaryKey: 'id',
    attributes: {
        id: {
            type: 'number',
            unique: true,
            autoIncrement: true
        },
        // name: {
        //     type: 'string',
        //     required: true,
        //     unique: true
        // },
        connection: {
            model: 'kongnode'
        },
        active : {
            type : 'boolean',
            defaultsTo : true
        },
        cron : {
            type : 'string',
            required : true
        },

        lastRunAt : {
            type : 'string',
            columnType: 'date',
            allowNull: true
        }
    },

    beforeUpdate: function (values, cb) {
        sails.log("SnapshotSchedule:beforeUpdate:called => ", values);


        cb();
    },

    afterUpdate: function (record, cb) {
        sails.log("SnapshotSchedule:afterUpdate:called => ", record);

        if(!record.active) {
            // Stop cron job
            Scheduler.remove(record);

        }else{
            // Start cron job
            Scheduler.add(record);
        }

        cb();
    },


    afterCreate: function (record, cb) {
        sails.log("SnapshotSchedule:afterCreate:called => ", record);

        // Start cron job
        Scheduler.add(record);

        cb();
    },

    afterDestroy: function (record, cb) {
        sails.log("SnapshotSchedule:afterDestroy:called => ", record);

        Scheduler.remove(record);

        cb();
    }
});
