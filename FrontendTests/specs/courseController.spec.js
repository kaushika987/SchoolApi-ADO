describe('CourseController', function () {
    var $scope, $rootScope, $q, $location, $controller, $httpBackend;
    var courseService, authService;

    beforeEach(module('schoolApp'));

    beforeEach(inject(function (_$rootScope_, _$controller_, _$q_, _$location_, _$httpBackend_) {
        $rootScope = _$rootScope_;
        $controller = _$controller_;
        $q = _$q_;
        $location = _$location_;
        $httpBackend = _$httpBackend_;
        $httpBackend.whenGET(/^views\//).respond(200, '');

        $scope = $rootScope.$new();
        courseService = jasmine.createSpyObj('courseService', ['getAll', 'create', 'update', 'remove']);
        authService = jasmine.createSpyObj('authService', ['isLoggedIn', 'isTeacher', 'logout']);
    }));

    function createController(loggedIn, teacher) {
        authService.isLoggedIn.and.returnValue(loggedIn);
        authService.isTeacher.and.returnValue(teacher);
        return $controller('CourseController', {
            $scope: $scope,
            courseService: courseService,
            authService: authService
        });
    }

    it('loads courses when the API responds successfully', function () {
        courseService.getAll.and.returnValue($q.resolve([{ id: 1, title: 'Maths' }]));

        createController(true, false);
        $rootScope.$digest();

        expect($scope.courses.length).toBe(1);
        expect($scope.error).toBe('');
    });

    it('shows an error message when loading fails', function () {
        courseService.getAll.and.returnValue($q.reject({ status: 500 }));

        createController(true, false);
        $rootScope.$digest();

        expect($scope.courses.length).toBe(0);
        expect($scope.error).toBe('Could not load courses.');
    });

    it('shows CRUD controls to a Teacher', function () {
        courseService.getAll.and.returnValue($q.resolve([]));

        createController(true, true);

        expect($scope.isTeacher).toBe(true);
    });

    it('hides CRUD controls from a Student', function () {
        courseService.getAll.and.returnValue($q.resolve([]));

        createController(true, false);

        expect($scope.isTeacher).toBe(false);
    });

    it('does not let a Student delete or save a course', function () {
        courseService.getAll.and.returnValue($q.resolve([]));
        createController(true, false);

        $scope.remove(1);
        $scope.form = { title: 'Hack', credits: 1 };
        $scope.save();

        expect(courseService.remove).not.toHaveBeenCalled();
        expect(courseService.create).not.toHaveBeenCalled();
    });

    it('lets a Teacher create a course and reloads the list', function () {
        courseService.getAll.and.returnValue($q.resolve([]));
        courseService.create.and.returnValue($q.resolve({ id: 9 }));
        createController(true, true);

        $scope.form = { title: 'Chemistry', credits: 3 };
        $scope.save();
        $rootScope.$digest();

        expect(courseService.create).toHaveBeenCalled();
        expect(courseService.getAll.calls.count()).toBe(2);
    });

    it('shows an error when saving fails', function () {
        courseService.getAll.and.returnValue($q.resolve([]));
        courseService.create.and.returnValue($q.reject({ status: 500 }));
        createController(true, true);

        $scope.form = { title: 'Chemistry', credits: 3 };
        $scope.save();
        $rootScope.$digest();

        expect($scope.error).toBe('Could not save the course.');
    });

    it('lets a Teacher delete a course', function () {
        courseService.getAll.and.returnValue($q.resolve([]));
        courseService.remove.and.returnValue($q.resolve());
        createController(true, true);

        $scope.remove(4);
        $rootScope.$digest();

        expect(courseService.remove).toHaveBeenCalledWith(4);
    });

    it('redirects to login when the user is not logged in', function () {
        createController(false, false);

        expect($location.path()).toBe('/login');
        expect(courseService.getAll).not.toHaveBeenCalled();
    });
});
