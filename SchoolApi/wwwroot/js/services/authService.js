(function () {
    'use strict';

    angular.module('schoolApp').factory('authService', ['$http', '$window', function ($http, $window) {
        var baseUrl = '/api/auth';
        var storage = $window.localStorage;

        return {
            login: function (credentials) {
                return $http.post(baseUrl + '/login', credentials).then(function (response) {
                    storage.setItem('token', response.data.token);
                    storage.setItem('role', response.data.role);
                    storage.setItem('name', response.data.name);
                    return response.data;
                });
            },
            register: function (model) {
                return $http.post(baseUrl + '/register', model).then(function (response) {
                    return response.data;
                });
            },
            logout: function () {
                storage.removeItem('token');
                storage.removeItem('role');
                storage.removeItem('name');
            },
            isLoggedIn: function () {
                return !!storage.getItem('token');
            },
            getRole: function () {
                return storage.getItem('role');
            },
            getName: function () {
                return storage.getItem('name');
            },
            isTeacher: function () {
                return storage.getItem('role') === 'Teacher';
            },
            isStudent: function () {
                return storage.getItem('role') === 'Student';
            }
        };
    }]);
})();
