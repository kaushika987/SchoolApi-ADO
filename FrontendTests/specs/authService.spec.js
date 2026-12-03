describe('authService', function () {
    var authService, $httpBackend;

    beforeEach(module('schoolApp'));

    beforeEach(inject(function (_authService_, _$httpBackend_) {
        authService = _authService_;
        $httpBackend = _$httpBackend_;
        $httpBackend.whenGET(/^views\//).respond(200, '');
        window.localStorage.clear();
    }));

    afterEach(function () {
        window.localStorage.clear();
    });

    it('stores token and role when login succeeds', function () {
        var creds = { email: 't@test.com', password: 'Teacher@123' };
        $httpBackend.expectPOST('/api/auth/login', creds)
            .respond(200, { token: 'abc123', role: 'Teacher', name: 'Teacher One' });

        var result;
        authService.login(creds).then(function (data) { result = data; });
        $httpBackend.flush();

        expect(result.role).toBe('Teacher');
        expect(window.localStorage.getItem('token')).toBe('abc123');
        expect(authService.isLoggedIn()).toBe(true);
        expect(authService.isTeacher()).toBe(true);
        expect(authService.isStudent()).toBe(false);
    });

    it('does not store a token when login fails with 401', function () {
        $httpBackend.expectPOST('/api/auth/login')
            .respond(401, { message: 'Invalid email or password.' });

        var error;
        authService.login({ email: 'x@test.com', password: 'wrong' }).catch(function (err) { error = err; });
        $httpBackend.flush();

        expect(error.status).toBe(401);
        expect(error.data.message).toBe('Invalid email or password.');
        expect(authService.isLoggedIn()).toBe(false);
    });

    it('identifies a Student role', function () {
        window.localStorage.setItem('token', 't');
        window.localStorage.setItem('role', 'Student');

        expect(authService.isStudent()).toBe(true);
        expect(authService.isTeacher()).toBe(false);
    });

    it('clears stored data on logout', function () {
        window.localStorage.setItem('token', 't');
        window.localStorage.setItem('role', 'Teacher');

        authService.logout();

        expect(authService.isLoggedIn()).toBe(false);
        expect(authService.getRole()).toBeNull();
    });
});
