(function () {
    'use strict';

    angular.module('schoolApp').factory('courseService', ['$http', function ($http) {
        var baseUrl = '/api/courses';

        function data(response) {
            return response.data;
        }

        return {
            getAll: function () {
                return $http.get(baseUrl).then(data);
            },
            create: function (course) {
                return $http.post(baseUrl, course).then(data);
            },
            update: function (id, course) {
                return $http.put(baseUrl + '/' + id, course).then(data);
            },
            remove: function (id) {
                return $http.delete(baseUrl + '/' + id).then(data);
            }
        };
    }]);
})();
