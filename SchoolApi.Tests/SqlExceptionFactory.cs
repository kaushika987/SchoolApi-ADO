using System.Runtime.CompilerServices;
using Microsoft.Data.SqlClient;

namespace SchoolApi.Tests
{
    // SqlException has no public constructor, so we create an empty one for tests.
    public static class SqlExceptionFactory
    {
        public static SqlException Create()
        {
            return (SqlException)RuntimeHelpers.GetUninitializedObject(typeof(SqlException));
        }
    }
}
