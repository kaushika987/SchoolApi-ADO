using System.Reflection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Moq;
using SchoolApi.Controllers;
using SchoolApi.Data;
using SchoolApi.Models;
using Xunit;

namespace SchoolApi.Tests
{
    public class CoursesControllerTests
    {
        private readonly Mock<ICourseRepository> _repo;
        private readonly CoursesController _controller;

        public CoursesControllerTests()
        {
            _repo = new Mock<ICourseRepository>();
            _controller = new CoursesController(_repo.Object);
        }

        private static Course SampleCourse(int id = 1) => new Course
        {
            Id = id,
            Title = "Mathematics",
            Description = "Algebra",
            Credits = 4
        };

        // ---------- READ ----------

        [Fact]
        public async Task GetAll_ReturnsOk_WithCourseList()
        {
            // Arrange
            _repo.Setup(r => r.GetAllAsync())
                 .ReturnsAsync(new List<Course> { SampleCourse(1), SampleCourse(2) });

            // Act
            var result = await _controller.GetAll();

            // Assert
            var ok = Assert.IsType<OkObjectResult>(result);
            var list = Assert.IsAssignableFrom<List<Course>>(ok.Value);
            Assert.Equal(2, list.Count);
        }

        [Fact]
        public async Task GetById_ExistingId_ReturnsOk()
        {
            // Arrange
            _repo.Setup(r => r.GetByIdAsync(1)).ReturnsAsync(SampleCourse(1));

            // Act
            var result = await _controller.GetById(1);

            // Assert
            var ok = Assert.IsType<OkObjectResult>(result);
            Assert.Equal("Mathematics", ((Course)ok.Value!).Title);
        }

        [Fact]
        public async Task GetById_UnknownId_ReturnsNotFound()
        {
            // Arrange
            _repo.Setup(r => r.GetByIdAsync(999)).ReturnsAsync((Course?)null);

            // Act
            var result = await _controller.GetById(999);

            // Assert
            Assert.IsType<NotFoundResult>(result);
        }

        // ---------- CREATE ----------

        [Fact]
        public async Task Create_ValidCourse_ReturnsCreated_WithNewId()
        {
            // Arrange
            _repo.Setup(r => r.CreateAsync(It.IsAny<Course>())).ReturnsAsync(10);
            var course = SampleCourse(0);

            // Act
            var result = await _controller.Create(course);

            // Assert
            var created = Assert.IsType<CreatedAtActionResult>(result);
            Assert.Equal(10, ((Course)created.Value!).Id);
            _repo.Verify(r => r.CreateAsync(course), Times.Once);
        }

        [Fact]
        public async Task Create_NullCourse_ReturnsBadRequest()
        {
            // Act
            var result = await _controller.Create(null!);

            // Assert
            Assert.IsType<BadRequestObjectResult>(result);
            _repo.Verify(r => r.CreateAsync(It.IsAny<Course>()), Times.Never);
        }

        // ---------- UPDATE ----------

        [Fact]
        public async Task Update_ValidCourse_ReturnsNoContent()
        {
            // Arrange
            _repo.Setup(r => r.UpdateAsync(It.IsAny<Course>())).ReturnsAsync(true);

            // Act
            var result = await _controller.Update(1, SampleCourse(1));

            // Assert
            Assert.IsType<NoContentResult>(result);
        }

        [Fact]
        public async Task Update_IdMismatch_ReturnsBadRequest()
        {
            // Act
            var result = await _controller.Update(5, SampleCourse(1));

            // Assert
            Assert.IsType<BadRequestObjectResult>(result);
            _repo.Verify(r => r.UpdateAsync(It.IsAny<Course>()), Times.Never);
        }

        [Fact]
        public async Task Update_CourseNotFound_ReturnsNotFound()
        {
            // Arrange
            _repo.Setup(r => r.UpdateAsync(It.IsAny<Course>())).ReturnsAsync(false);

            // Act
            var result = await _controller.Update(1, SampleCourse(1));

            // Assert
            Assert.IsType<NotFoundResult>(result);
        }

        // ---------- DELETE ----------

        [Fact]
        public async Task Delete_ExistingCourse_ReturnsNoContent()
        {
            // Arrange
            _repo.Setup(r => r.DeleteAsync(1)).ReturnsAsync(true);

            // Act
            var result = await _controller.Delete(1);

            // Assert
            Assert.IsType<NoContentResult>(result);
        }

        [Fact]
        public async Task Delete_MissingCourse_ReturnsNotFound()
        {
            // Arrange
            _repo.Setup(r => r.DeleteAsync(999)).ReturnsAsync(false);

            // Act
            var result = await _controller.Delete(999);

            // Assert
            Assert.IsType<NotFoundResult>(result);
        }

        // ---------- EXCEPTION HANDLING ----------

        [Fact]
        public async Task GetAll_WhenSqlException_Returns500()
        {
            // Arrange
            _repo.Setup(r => r.GetAllAsync()).ThrowsAsync(SqlExceptionFactory.Create());

            // Act
            var result = await _controller.GetAll();

            // Assert
            var obj = Assert.IsType<ObjectResult>(result);
            Assert.Equal(500, obj.StatusCode);
        }

        [Fact]
        public async Task Create_WhenSqlException_Returns500()
        {
            // Arrange
            _repo.Setup(r => r.CreateAsync(It.IsAny<Course>())).ThrowsAsync(SqlExceptionFactory.Create());

            // Act
            var result = await _controller.Create(SampleCourse(0));

            // Assert
            var obj = Assert.IsType<ObjectResult>(result);
            Assert.Equal(500, obj.StatusCode);
        }

        // ---------- ROLE-BASED ACCESS ----------

        [Theory]
        [InlineData("Create")]
        [InlineData("Update")]
        [InlineData("Delete")]
        public void WriteActions_RequireTeacherRole(string actionName)
        {
            // Arrange + Act
            var attr = typeof(CoursesController)
                .GetMethod(actionName)!
                .GetCustomAttribute<AuthorizeAttribute>();

            // Assert
            Assert.NotNull(attr);
            Assert.Equal("Teacher", attr!.Roles);
        }

        [Theory]
        [InlineData("GetAll")]
        [InlineData("GetById")]
        public void ReadActions_AreNotRestrictedToTeacher(string actionName)
        {
            // Arrange + Act
            var attr = typeof(CoursesController)
                .GetMethod(actionName)!
                .GetCustomAttribute<AuthorizeAttribute>();

            // Assert: no Teacher-only rule, so Students can read
            Assert.Null(attr);
        }
    }
}
