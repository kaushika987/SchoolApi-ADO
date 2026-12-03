(function () {
    'use strict';

    angular.module('schoolApp').controller('CourseController',
        ['$scope', '$location', 'courseService', 'authService',
            function ($scope, $location, courseService, authService) {
                $scope.courses = [];
                $scope.error = '';
                $scope.form = {};
                $scope.editing = false;
                $scope.isTeacher = authService.isTeacher();

                $scope.load = function () {
                    courseService.getAll().then(function (courses) {
                        $scope.courses = courses;
                        $scope.error = '';
                    }, function () {
                        $scope.error = 'Could not load courses.';
                    });
                };

                $scope.edit = function (course) {
                    if (!$scope.isTeacher) { return; }
                    $scope.form = angular.copy(course);
                    $scope.editing = true;
                };

                $scope.reset = function () {
                    $scope.form = {};
                    $scope.editing = false;
                };

                $scope.save = function () {
                    if (!$scope.isTeacher) { return; }
                    var request = $scope.editing
                        ? courseService.update($scope.form.id, $scope.form)
                        : courseService.create($scope.form);
                    request.then(function () {
                        $scope.reset();
                        $scope.load();
                    }, function () {
                        $scope.error = 'Could not save the course.';
                    });
                };

                $scope.remove = function (id) {
                    if (!$scope.isTeacher) { return; }
                    courseService.remove(id).then(function () {
                        $scope.load();
                    }, function () {
                        $scope.error = 'Could not delete the course.';
                    });
                };

                $scope.logout = function () {
                    authService.logout();
                    $location.path('/login');
                };

                if (!authService.isLoggedIn()) {
                    $location.path('/login');
                } else {
                    $scope.load();
                }
            }]);
})();
