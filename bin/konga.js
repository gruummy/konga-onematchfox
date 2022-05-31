#!/usr/bin/env node bin
require('dotenv').config()
var argv = require('minimist')(process.argv.slice(2));
var child_process = require('child_process');
var spawn = child_process.spawn
var path = require('path')
var _ = require('lodash');
var Sails = require('sails');


if (argv._[0] === 'help') {
    console.log("Usage:");
    logHelp()
    process.exit()
}
else if (argv._[0] === 'play')
{
    var port = process.env.PORT || argv.port
    var host = process.env.HOST || argv.host

    console.log("------------------------------------------------------")
    console.log("Playing Konga!")
    console.log("------------------------------------------------------")
    console.log("")

    console.log(argv)

    var args = ["app.js","--prod"]
    if(port) args.push("--port=" + port)
    if(host) args.push("--host=" + host)

    console.log(args)

    var cmd = spawn('node',
        args,
        {cwd : path.join(__dirname,".."), stdio: "inherit"});
    cmd.on('exit', function(code){
        console.log("Exiting",code);
    });
}
else if(argv._[0] === 'prepare') {

  // Validate node version
  const Utils = require('../api/services/Utils');
  if(!Utils.isRuntimeVersionSupported()) {
    console.error("Incompatible Node.js version. Please make sure that you have Node.js >= 8 installed.")
    process.exit(1);
  }

  Sails.log("Preparing database...")

  require("../makedb")(function(err) {
    if(err) return process.exit(1);

    var node_env = process.env.NODE_ENV
    delete process.env.NODE_ENV

    Sails.load({
      environment: 'development',
      hooks: {
        grunt: false
      }
    }, function callback(error, sails) {

      process.env.NODE_ENV = node_env

      if(error) {
        Sails.log.error("Failed to prepare database:",error)
        return process.exit(1);
      }

      sails.log("Database migrations completed!")
      process.exit()

    });
  });

}
else
{
    console.log(argv)
    console.log("Unknown command. Try one of:");
    logHelp()
}

function logHelp() {
    console.log("==============================");
    console.log("konga play      | Start Konga.");
    console.log("==============================");
    process.exit()
}
