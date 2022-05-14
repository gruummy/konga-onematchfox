'use strict';

/**
 * Policy to set necessary create data to body.
 *
 * @param   {Request}   request     Request object
 * @param   {Response}  response    Response object
 * @param   {Function}  next        Callback function
 */

function alphanum(value) {
    if (/[^a-zA-Z0-9]/.test(value)) {
        return false;
    }
    return true;
}

module.exports = function createUser(request, _, next) {
    sails.log.verbose(__filename + ':' + __line + ' [Policy.createUser() called]');

    if (!request.body.passports) return next()

    var password = request.body.passports.password
    var confirmation = request.body.password_confirmation

    if (!password) {
        var error = new Error();

        error.Errors = {
            password: [
                {
                    message: 'The password field is required.'
                }
            ]
        }

        error.status = 400;

        return next(error);
    }

    if (password.length < 7) {
        var error = new Error();

        error.Errors = {
            password: [
                {
                    message: 'The password must be at least 7 characters long.'
                }
            ]
        }

        error.status = 400;

        return next(error);
    }

    if (!alphanum(password)) {
        var error = new Error();

        error.Errors = {
            password: [
                {
                    message: 'Only alphanumeric characters are allowed'
                }
            ]
        }

        error.status = 400;

        return next(error);
    }

    if (password != confirmation) {
        var error = new Error();

        error.Errors = {
            password_confirmation: [
                {
                    message: 'Password and password confirmation don\'t match'
                }
            ]
        }

        error.status = 400;

        return next(error);
    } else {
      // HACK ALERT: Feels really naff doing this here but `User.beforeCreate`
      // was never being fired? Either conflicts with this method or perhaps
      // only gets called after validation?

      Passport.create(request.body.passports, function(err, createdPassport) {
        // TODO:
        // - Orphaned passport record created even if user is not
        // - Failure to create user not actually displayed in UI? E.g. require field not populated
        if (err) next(err);
        request.body.passports = [createdPassport.id]

        next();
      }, { fetch: true });
    }
};
