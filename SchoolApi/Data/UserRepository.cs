using Microsoft.Data.SqlClient;
using SchoolApi.Models;

namespace SchoolApi.Data
{
    public class UserRepository : IUserRepository
    {
        private readonly string _connectionString;

        public UserRepository(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("DefaultConnection")!;
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(
                "SELECT Id, Name, DOB, Designation, Email, PasswordHash FROM Users WHERE Email = @Email", conn);
            cmd.Parameters.AddWithValue("@Email", email);
            await conn.OpenAsync();
            using var r = await cmd.ExecuteReaderAsync();
            if (!await r.ReadAsync()) return null;
            return new User
            {
                Id = r.GetInt32(0),
                Name = r.GetString(1),
                DOB = r.GetDateTime(2),
                Designation = r.GetString(3),
                Email = r.GetString(4),
                PasswordHash = r.GetString(5)
            };
        }

        public async Task<int> CreateAsync(User user)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(
                "INSERT INTO Users(Name, DOB, Designation, Email, PasswordHash) OUTPUT INSERTED.Id " +
                "VALUES(@Name, @DOB, @Designation, @Email, @PasswordHash)", conn);
            cmd.Parameters.AddWithValue("@Name", user.Name);
            cmd.Parameters.AddWithValue("@DOB", user.DOB.Date);
            cmd.Parameters.AddWithValue("@Designation", user.Designation);
            cmd.Parameters.AddWithValue("@Email", user.Email);
            cmd.Parameters.AddWithValue("@PasswordHash", user.PasswordHash);
            await conn.OpenAsync();
            return (int)(await cmd.ExecuteScalarAsync())!;
        }
    }
}
