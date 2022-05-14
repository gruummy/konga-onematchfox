'use strict';

var _ = require('lodash');

/**
 * KongNode.js
 *
 * @description :: TODO: You might write a short summary of how this model works and what it represents here.
 * @docs        :: http://sailsjs.org/#!documentation/models
 */
module.exports = _.merge(_.cloneDeep(require('../base/Model')), {
    tableName: "konga_kong_snapshots",
    primaryKey: 'id',
    attributes: {
        id: {
            type: 'number',
            unique: true,
            autoIncrement: true
        },
        name: {
            type: 'string',
            required: true,
            unique: true
        },
        kong_node_name: {
            type: 'string'
        },
        kong_node_url: {
            type: 'string'
        },
        kong_version: {
            type: 'string'
        },
        data: {
            type: 'json',
            required: true
        }
    },
    afterCreate: function (record, cb) {
        sails.log("Snapshot created!!!!!!!!!!!!!!!!!!!!!!!!!")
        sails.sockets.blast('events.snapshots', {
            verb : 'created',
            data : record
        });
        cb()
    }
});
