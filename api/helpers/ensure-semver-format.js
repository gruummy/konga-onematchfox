'use strict'

module.exports = {

  friendlyName: 'Ensures Semantic Version Format',
  description: 'Ensures that the given string is a valid semantic version',
  inputs: {
    version: {
      type: 'string',
      description: 'Version string',
      required: false
    }
  },
  sync: true,
  /**
   * Fix invalid semver formats like `0.14.0rc2`
   * A valid semver format would be `0.14.0-rc2`
   * This patch addresses a very specific version invalidity.
   * It does not intent to fix invalid semver formats in general.
   * @param version
   */
  fn: function (inputs, exits) {
    if (inputs.version.indexOf("-") < 0) {
      // Find the index of the first alphanumeric character in the version string
      let firstAlphaIndex = version.search(/[a-zA-Z]/);
      if(firstAlphaIndex > -1) {
        // Remove everything from that character onward
        return exits.success(version.substring(0, firstAlphaIndex));
      }
    }

    return exits.success(version);
  },
}
