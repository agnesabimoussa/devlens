using Microsoft.EntityFrameworkCore;

namespace project
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        // Add DbSet properties for your database tables here
        // e.g., public DbSet<User> Users { get; set; }
    }
}
