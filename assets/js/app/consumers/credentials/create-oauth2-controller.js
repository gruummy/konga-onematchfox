/**
 * This file contains all necessary Angular controller definitions for 'frontend.admin.login-history' module.
 *
 * Note that this file should only contain controllers and nothing else.
 */
(function() {
  'use strict';

  angular.module('frontend.consumers')
    .controller('CreateOAuth2Controller', [
      '_','$scope', '$rootScope', '$log','ConsumerService','MessageService','$uibModalInstance','_consumer', 'KongErrorService',
      function controller(_, $scope, $rootScope, $log, ConsumerService, MessageService, $uibModalInstance,_consumer, KongErrorService ) {

          $scope.consumer = _consumer
          $scope.create = create
          $scope.close = function(){
              $uibModalInstance.dismiss()
          }

          $scope.data = {
              name : '',
              client_type : 'confidential',
              client_id : '',
              client_secret : '',
              hash_secret : true,
              redirect_uris: []
          }


          function create() {

              // Remove optional elements from data structure so these aren't sent to the admin API
              var data = $scope.data;
              if (!data.client_id)
                delete data.client_id;

              if (!data.client_secret)
                delete data.client_secret;

              if (!data.hash_secret)
                delete data.hash_secret;
              
              console.log("oauth2 credential", data);

              ConsumerService.addCredential($scope.consumer.id,'oauth2',$scope.data).then(function(resp){
                  $log.debug("OAuth2 generated",resp)
                  $rootScope.$broadcast('consumer.oauth2.created')
                  $uibModalInstance.dismiss()
              }).catch(function(err){
                  $log.error(err)
                  KongErrorService.handle($scope, err);
              })
          }

      }
    ])
}());
