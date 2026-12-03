(function () {
    'use strict';

    angular.module('schoolApp', ['ngRoute'])
        .config(['$routeProvider', '$httpProvider', function ($routeProvider, $httpProvider) {
            $routeProvider
                .when('/login', { templateUrl: 'views/login.html', controller: 'LoginController' })
                .when('/register', { templateUrl: 'views/register.html', controller: 'RegisterController' })
                .when('/courses', { templateUrl: 'views/courses.html', controller: 'CourseController' })
                .otherwise({ redirectTo: '/login' });

            // Adds the JWT to every request
            $httpProvider.interceptors.push('authInterceptor');
        }])
        .run(['$rootScope', 'authService', function ($rootScope, authService) {
            $rootScope.auth = authService;
        }]);
})();
