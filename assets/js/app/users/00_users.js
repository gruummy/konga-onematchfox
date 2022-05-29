
(function() {
    'use strict';

    angular.module('frontend.users', [
    ]);

    // Module configuration
    angular.module('frontend.users')
        .config([
            '$stateProvider',
            function config($stateProvider) {
                $stateProvider
                    .state('users', {
                        url: '/users',
                        parent : 'frontend',
                        cache : false,
                        data : {
                            pageName : "Users",
                            //displayName : "konga users",
                            pageDescription : "Manage Konga users and user roles"
                        },
                        views: {
                            'content@': {
                                templateUrl: 'js/app/users/index.html',
                                controller: 'UsersController',
                                resolve: {
                                    _items: [
                                        'ListConfig',
                                        'UserModel',
                                        'AuthService',
                                        function resolve(
                                            ListConfig,
                                            UserModel,
                                            AuthService
                                        ) {
                                            if (!AuthService.isAdmin()) return;

                                            var config = ListConfig.getConfig();

                                            var parameters = {
                                                // populate: 'node',
                                                limit: config.itemsPerPage,
                                                sort: 'createdAt DESC'
                                            };

                                            return UserModel.load(parameters);
                                        }
                                    ],
                                    _count: [
                                        'UserModel',
                                        'AuthService',
                                        function resolve(UserModel, AuthService) {
                                            if (!AuthService.isAdmin()) return 1;
                                            return UserModel.count();
                                        }
                                    ]
                                }
                            }
                        }
                    })
                    .state('users.create', {
                        url: '/create',
                        data : {
                            pageName : "Create User",
                            displayName : "create",
                            pageDescription : null
                        },
                        views: {
                            'content@': {
                                templateUrl: 'js/app/users/user-create.html',
                                controller: 'UserCreateController'
                            }
                        }
                    })
                    .state('users.show', {
                        url: '/:id',
                        data : {
                            pageName : "User profile",
                            displayName : "profile",
                            pageDescription : null
                        },
                        views: {
                            'content@': {
                                templateUrl: 'js/app/users/user.html',
                                controller: 'UserController',
                                resolve: {
                                    _user: [
                                        '$stateParams',
                                        'UserModel',
                                        function resolve(
                                            $stateParams,
                                            UserModel
                                        ) {
                                            return UserModel.fetch($stateParams.id);
                                        }
                                    ],
                                }
                            }
                        }
                    })
            }
        ])
    ;
}());
