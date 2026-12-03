using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using SchoolApi.Data;
using SchoolApi.Models;
using SchoolApi.Services;

namespace SchoolApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserRepository _users;
        private readonly ITokenService _tokens;

        public AuthController(IUserRepository users, ITokenService tokens)
        {
            _users = users;
            _tokens = tokens;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            try
            {
                if (await _users.GetByEmailAsync(request.Email) != null)
                    return Conflict(new { message = "Email already registered." });

                var user = new User
                {
                    Name = request.Name,
                    DOB = request.DOB,
                    Designation = request.Designation,
                    Email = request.Email,
                    PasswordHash = PasswordHasher.Hash(request.Password)
                };
                user.Id = await _users.CreateAsync(user);
                return StatusCode(201, new { message = "Registered successfully.", id = user.Id });
            }
            catch (SqlException)
            {
                return StatusCode(500, new { message = "Database error." });
            }
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            try
            {
                var user = await _users.GetByEmailAsync(request.Email);
                if (user == null || !PasswordHasher.Verify(request.Password, user.PasswordHash))
                    return Unauthorized(new { message = "Invalid email or password." });

                return Ok(new
                {
                    token = _tokens.CreateToken(user),
                    name = user.Name,
                    role = user.Designation
                });
            }
            catch (SqlException)
            {
                return StatusCode(500, new { message = "Database error." });
            }
        }
    }
}
