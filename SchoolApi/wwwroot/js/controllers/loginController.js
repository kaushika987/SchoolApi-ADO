(function () {
    'use strict';

    angular.module('schoolApp').controller('LoginController',
        ['$scope', '$location', 'authService', function ($scope, $location, authService) {
            $scope.credentials = { email: '', password: '' };
            $scope.error = '';

            $scope.login = function () {
                $scope.error = '';
                authService.login($scope.credentials).then(function () {
                    $location.path('/courses');
                }, function (err) {
                    $scope.error = (err.data && err.data.message) ? err.data.message : 'Login failed. Please try again.';
                });
            };
        }]);
})();
