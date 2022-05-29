'use strict';

var async = require('async');
var _ = require('lodash');
var fs = require('fs');

module.exports.bootstrap = function bootstrap(next) {
    /**
     * It's very important to trigger this 'next' method when you are finished with the bootstrap!
     * (otherwise your server will never lift, since it's waiting on the bootstrap)
     */
    sails.services.passport.loadStrategies();

    // Create Konga data directories
    var dirs = [( process.env.STORAGE_PATH || './kongadata/' ), ( process.env.STORAGE_PATH || './kongadata/' )+ 'uploads']
    dirs.forEach(function(dir){
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir);
        }
    })

    if (sails.config.environment == 'test') {
        sails.models.user
            .find()
            .exec(function callback(error, users) {
            if (error) {
                next(error);
            } else if (users.length !== 0 && JSON.stringify(users[0]) !== '{}') {
                next();
            } else {
                sails.log.verbose(__filename + ':' + __line + ' [bootstrap] Populating database with fixture data...');

                var _ = require('lodash');
                var Barrels = require('barrels');
                var barrels = new Barrels();
                var fixtures = _.keys(barrels.data);

                barrels.populate(['user'], function(error) {
                if (error) {
                    next(error);
                }

                fixtures = _.without(fixtures, 'user');

                barrels.populate(fixtures, next, false);
                }, false);
            }
            });
        return next();
    }

    async.series([
        seedUsers, // next???
        seedPassports,
        seedKongNodes,
        seedEmailTransport,

        function seedOrMergeSettings(cb) {
            var seeds = sails.models.settings.seedData[0]
            sails.models.settings.find().limit(1)
                .exec(function(err,data) {
                    if (err) return cb(err);

                    var _data = _.merge(seeds,data[0] || {})
                    sails.models.settings.updateOrCreate({
                          id : _data.id
                      },
                      _data,
                      function (err) {
                          if (err) return cb(err)
                          return cb()
                      })
                })
        },

        function activateExistingUsers(cb) {
            // Assign the same activation token to existing users
            // for simplicity.
            // After all, it's not like they're
            // going to use it again.
            var { v4: uuidv4 } = require('uuid');

            sails.models.user
                .update({
                    activationToken : undefined

                },{active : true,activationToken : uuidv4()})
                .exec(cb)
        }
    ], next);
};

function seedUsers(cb) {
    let seedData = getUserSeedData().map(function (orig) {
      return {
        "username": orig.username,
        "email": orig.email,
        "firstName": orig.firstName,
        "lastName": orig.lastName,
        "admin": orig.admin,
        "active": orig.active
      }
    });

    seed("user", seedData, cb)
}

function seedPassports(cb) {
    let seedDataWithPasswords = getUserSeedData().filter(function(user) {
      return user.password != 'undefined'
    });
    async.each(seedDataWithPasswords, function(userSeed, callback) {
      sails.models.user
        .findOne({username: userSeed.username}).populate('passports')
        .exec(function (err, user) {
          if (err) return callback(err)

          var passports = user.passports.filter(function(passport) {
            return passport.protocol === "local";
          })

          if (passports.length === 0) {
            sails.models.passport
              .create({
                  protocol: "local",
                  password : userSeed.password,
                  user : user.id
              }).exec(function(err) {
                  return callback(err)
              })
          } else {
            sails.models.passport
              .updateOne({ id: passports[0].id })
              .set({ password: userSeed.password })
              .exec(function(err) {
                return callback(err)
              });
          }
        })
    }, err => {
      return cb(err);
    });
}

function seedKongNodes(cb) {
    let seedData = getSeedData('KONGA_SEED_KONG_NODE_DATA_SOURCE_FILE', 'kong_node').map(function (orig) {
        var auth = (orig => {
        switch (orig.type) {
            case 'default':
            return {}
            case 'key_auth':
            return {
                "kong_api_key": orig.kong_api_key
            }
            case 'jwt':
            return {
                "jwt_algorithm": orig.jwt_algorithm,
                "jwt_key": orig.jwt_key,
                "jwt_secret": orig.jwt_secret,
            }
            default:
            throw Error('Unimplemented')
        }
        });
        return Object.assign({
            "name": orig.name,
            "type": orig.type,
            "kong_admin_url": orig.kong_admin_url,
            "health_checks": orig.health_checks,
            "health_check_details": orig.health_check_details,
        }, auth(orig))
    })

    seed("kongnode", seedData, cb);
}

function seedEmailTransport(cb) {
    let seedData = sails.models.emailtransport.seedData;
    seed("emailtransport", seedData, cb);
}

/**
 * This method adds records to the database
 *
 * To use add a variable 'seedData' in your model and call the
 * method in the bootstrap.js file
 */
async function seed(modelName, seedData, callback) {

    if (!seedData) {
        sails.log.debug('No data available to seed ' + modelName);
        return callback();
    }

    var model = sails.models[modelName];

    model.count().exec(function (err, count) {
        if (err) {
          sails.log.error("Failed to seed " + modelName, err);
          return cb(err);
        }

        if (count === 0) {
          sails.log.debug('Seeding ' + modelName + '...');
          if (seedData instanceof Array) {
            model.createEach(seedData).exec(function (err) {
              if (err) {
                sails.log.debug(err);
                callback();
              } else {
                sails.log.debug(modelName + ' seed planted');
                callback();
              }
            });
          } else {
            model.create(seedData).exec(function (err) {
              if (err) {
                sails.log.debug(err);
                callback();
              } else {
                sails.log.debug(modelName + ' seed planted');
                callback();
              }
            });
          }
        } else {
            if (modelName === 'emailtransport') {
                // Update records
                updateRecords(model, modelName, seedData, callback);
            } else {
                sails.log.debug(modelName + ' had models, so no seed needed');
                return callback();
            }
        }
    });
}

function updateRecords(model, modelName, seedData, callback) {
  model.find({}).exec(function (err, results) {
    if (err) {
        sails.log.debug(err);
        callback();
    } else {
      var data = [];
      seedData.forEach(function (seed) {
        const updateItem = _.find(results, (item) => {
            return item.name === seed.name;
        })
        if(updateItem) data.push(_.merge(seed, updateItem));
      })

      var fns = [];

      data.forEach(function (item) {
        fns.push(function(cb){
          model.update({
            id :item.id
          }, _.omit(item, ["id"])).exec(cb)
        })
      })

      async.series(fns,function (err,data) {
        if (err) {
          sails.log.debug(err);
          callback();
        } else {
          sails.log.debug(modelName + ' seeds updated');
          callback();
        }
      })
    }
  });
}

function getUserSeedData() {
  return getSeedData('KONGA_SEED_USER_DATA_SOURCE_FILE', 'user');
}

/*
 Return the seed data to be used, either from a file or hardcoded depending
 on environment variable setting
*/
function getSeedData(env_var_name, model_name) {
  var readEnvVar = process.env[env_var_name];
  if (typeof(readEnvVar) == 'undefined') {
    return [];
  }

  readEnvVar = readEnvVar.trim();
  if (readEnvVar.length == 0) {
    return [];
  }

  if (!fs.existsSync(readEnvVar)) {
    console.log('Could not find ' + readEnvVar + ' from ' + env_var_name);
    readEnvVar = undefined;
  }

  try {
    var seedData = require(readEnvVar);
    if (typeof(seedData) != 'object') {
      return [];
    }

    // We may place other checks on file contents here if required
    console.log('Successfully read in ' + model_name + ' seed data file');
    return seedData
  } catch (e) {
    console.log(e);
    console.log('Failed to load ' + readEnvVar + ' from ' + env_var_name);
    console.log('Reverting to default ' + model_name + ' seed');
    return [];
  }
}
