using Microsoft.Data.SqlClient;
using SchoolApi.Models;

namespace SchoolApi.Data
{
    public class CourseRepository : ICourseRepository
    {
        private readonly string _connectionString;

        public CourseRepository(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("DefaultConnection")!;
        }

        public async Task<List<Course>> GetAllAsync()
        {
            var list = new List<Course>();
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("SELECT Id, Title, Description, Credits FROM Courses ORDER BY Id", conn);
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            while (await reader.ReadAsync())
            {
                list.Add(Map(reader));
            }
            return list;
        }

        public async Task<Course?> GetByIdAsync(int id)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("SELECT Id, Title, Description, Credits FROM Courses WHERE Id = @Id", conn);
            cmd.Parameters.AddWithValue("@Id", id);
            await conn.OpenAsync();
            using var reader = await cmd.ExecuteReaderAsync();
            return await reader.ReadAsync() ? Map(reader) : null;
        }

        public async Task<int> CreateAsync(Course course)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(
                "INSERT INTO Courses(Title, Description, Credits) OUTPUT INSERTED.Id VALUES(@Title, @Description, @Credits)", conn);
            cmd.Parameters.AddWithValue("@Title", course.Title);
            cmd.Parameters.AddWithValue("@Description", (object?)course.Description ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@Credits", course.Credits);
            await conn.OpenAsync();
            return (int)(await cmd.ExecuteScalarAsync())!;
        }

        public async Task<bool> UpdateAsync(Course course)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(
                "UPDATE Courses SET Title=@Title, Description=@Description, Credits=@Credits WHERE Id=@Id", conn);
            cmd.Parameters.AddWithValue("@Id", course.Id);
            cmd.Parameters.AddWithValue("@Title", course.Title);
            cmd.Parameters.AddWithValue("@Description", (object?)course.Description ?? DBNull.Value);
            cmd.Parameters.AddWithValue("@Credits", course.Credits);
            await conn.OpenAsync();
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand("DELETE FROM Courses WHERE Id = @Id", conn);
            cmd.Parameters.AddWithValue("@Id", id);
            await conn.OpenAsync();
            return await cmd.ExecuteNonQueryAsync() > 0;
        }

        private static Course Map(SqlDataReader r) => new Course
        {
            Id = r.GetInt32(0),
            Title = r.GetString(1),
            Description = r.IsDBNull(2) ? null : r.GetString(2),
            Credits = r.GetInt32(3)
        };
    }
}
