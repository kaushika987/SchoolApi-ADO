using SchoolApi.Models;

namespace SchoolApi.Data
{
    public interface IUserRepository
    {
        Task<User?> GetByEmailAsync(string email);
        Task<int> CreateAsync(User user);
    }
}
