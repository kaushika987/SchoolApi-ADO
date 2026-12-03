describe('courseService', function () {
    var courseService, $httpBackend;

    beforeEach(module('schoolApp'));

    beforeEach(inject(function (_courseService_, _$httpBackend_) {
        courseService = _courseService_;
        $httpBackend = _$httpBackend_;
        $httpBackend.whenGET(/^views\//).respond(200, '');
        window.localStorage.clear();
    }));

    afterEach(function () {
        $httpBackend.verifyNoOutstandingExpectation();
    });

    it('getAll returns the courses on a successful response', function () {
        $httpBackend.expectGET('/api/courses').respond(200, [{ id: 1, title: 'Maths' }, { id: 2, title: 'Physics' }]);

        var result;
        courseService.getAll().then(function (data) { result = data; });
        $httpBackend.flush();

        expect(result.length).toBe(2);
        expect(result[0].title).toBe('Maths');
    });

    it('getAll rejects when the API returns 500', function () {
        $httpBackend.expectGET('/api/courses').respond(500, { message: 'Database error.' });

        var error;
        courseService.getAll().catch(function (err) { error = err; });
        $httpBackend.flush();

        expect(error.status).toBe(500);
    });

    it('sends the JWT in the Authorization header', function () {
        window.localStorage.setItem('token', 'abc123');
        $httpBackend.expectGET('/api/courses', function (headers) {
            return headers.Authorization === 'Bearer abc123';
        }).respond(200, []);

        courseService.getAll();
        $httpBackend.flush();
    });

    it('create posts the course', function () {
        var course = { title: 'Chemistry', description: 'Basics', credits: 3 };
        $httpBackend.expectPOST('/api/courses', course).respond(201, { id: 5, title: 'Chemistry' });

        var result;
        courseService.create(course).then(function (data) { result = data; });
        $httpBackend.flush();

        expect(result.id).toBe(5);
    });

    it('update puts to the course id', function () {
        $httpBackend.expectPUT('/api/courses/3').respond(204);

        courseService.update(3, { id: 3, title: 'Updated', credits: 2 });
        $httpBackend.flush();
    });

    it('remove deletes by id', function () {
        $httpBackend.expectDELETE('/api/courses/3').respond(204);

        courseService.remove(3);
        $httpBackend.flush();
    });
});
