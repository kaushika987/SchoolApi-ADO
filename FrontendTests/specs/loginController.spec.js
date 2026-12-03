describe('LoginController', function () {
    var $scope, $rootScope, $q, $location, $controller, $httpBackend, authService;

    beforeEach(module('schoolApp'));

    beforeEach(inject(function (_$rootScope_, _$controller_, _$q_, _$location_, _$httpBackend_) {
        $rootScope = _$rootScope_;
        $controller = _$controller_;
        $q = _$q_;
        $location = _$location_;
        $httpBackend = _$httpBackend_;
        $httpBackend.whenGET(/^views\//).respond(200, '');

        $scope = $rootScope.$new();
        authService = jasmine.createSpyObj('authService', ['login']);
        $controller('LoginController', { $scope: $scope, authService: authService });
    }));

    it('goes to the courses page when login succeeds', function () {
        authService.login.and.returnValue($q.resolve({ role: 'Teacher' }));
        $scope.credentials = { email: 't@test.com', password: 'Teacher@123' };

        $scope.login();
        $rootScope.$digest();

        expect($location.path()).toBe('/courses');
        expect($scope.error).toBe('');
    });

    it('shows the server message when login fails', function () {
        authService.login.and.returnValue($q.reject({ status: 401, data: { message: 'Invalid email or password.' } }));

        $scope.login();
        $rootScope.$digest();

        expect($scope.error).toBe('Invalid email or password.');
    });

    it('shows a default message when the failure has no message', function () {
        authService.login.and.returnValue($q.reject({ status: 500, data: null }));

        $scope.login();
        $rootScope.$digest();

        expect($scope.error).toBe('Login failed. Please try again.');
    });
});
