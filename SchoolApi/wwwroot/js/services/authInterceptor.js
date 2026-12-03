(function () {
    'use strict';

    angular.module('schoolApp').factory('authInterceptor', ['$q', '$window', function ($q, $window) {
        return {
            request: function (config) {
                var token = $window.localStorage.getItem('token');
                if (token) {
                    config.headers = config.headers || {};
                    config.headers.Authorization = 'Bearer ' + token;
                }
                return config;
            },
            responseError: function (rejection) {
                // Token missing or expired: clear it and go to login
                if (rejection.status === 401 && $window.localStorage.getItem('token')) {
                    $window.localStorage.clear();
                    $window.location.hash = '#!/login';
                }
                return $q.reject(rejection);
            }
        };
    }]);
})();
