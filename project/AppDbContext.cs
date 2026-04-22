using Microsoft.EntityFrameworkCore;

// to be implemented
// decide on db structure and modify here
namespace project
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        // This allows you to query and save Users in the database
        public DbSet<User> Users { get; set; }
    }

    // A data model representing the user table in your database
    public class User
    {
        public int Id { get; set; }
        public string GitHubLogin { get; set; }
        public string Name { get; set; }
        public string ProfileUrl { get; set; }
        public int PublicRepos { get; set; }
        public int PrivateRepos { get; set; }
        public string Scopes { get; set; }
        public string Token { get; set; }
    }

    public class Repos
    {

    }
}