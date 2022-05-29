"use strict";

/**
 * Policy to restrict access to users endpoints to admin users or only self for non-admin users.
 *
 * @param   {Request}   request     Request object
 * @param   {Response}  response    Response object
 * @param   {Function}  next        Callback function
 */
module.exports = function adminOrSelf(request, response, next) {
  sails.models["user"]
    .findOne(request.token)
    .exec(function exec(error, user) {
      if (error) {
        next(error);
      } else if (!user) {
        error = new Error();
        error.status = 401;
        error.message = "User not found - Please login.";
        next(error);
      } else if (user.admin) {
        request.admin = true
        next();
      } else {
        // Non-admin user making request
        var id = request.param('id')
        if (id === undefined || id != user.id) {
          return response.forbidden();
        }

        next();
      }
    });
};
