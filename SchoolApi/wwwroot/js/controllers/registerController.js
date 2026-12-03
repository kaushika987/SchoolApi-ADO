(function () {
    'use strict';

    angular.module('schoolApp').controller('RegisterController',
        ['$scope', 'authService', function ($scope, authService) {
            $scope.model = { name: '', dob: null, designation: 'Student', email: '', password: '' };
            $scope.error = '';
            $scope.success = '';

            $scope.register = function () {
                $scope.error = '';
                $scope.success = '';
                authService.register($scope.model).then(function () {
                    $scope.success = 'Registered successfully. You can log in now.';
                }, function (err) {
                    $scope.error = (err.data && err.data.message) ? err.data.message : 'Registration failed. Check your details.';
                });
            };
        }]);
})();
