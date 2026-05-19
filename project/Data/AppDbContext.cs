using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Linq;
// DateTime import
using DateTime = System.DateTime;
// ICollection import
using System.Collections.Generic;

namespace project.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        // allows to query and save Users in the database
        public DbSet<User> Users { get; set; }
        public DbSet<Session> Sessions { get; set; }
        public DbSet<UserInfo> UserInfos { get; set; }
        public DbSet<Repository> Repositories { get; set; }
        public DbSet<ReviewComment> ReviewComments { get; set; }
        public DbSet<Classification> Classifications { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                var connectionString = System.Environment.GetEnvironmentVariable("MYSQL_URL");
                if (!string.IsNullOrEmpty(connectionString))
                {
                    optionsBuilder.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString));
                }
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // unique GithubLogin
            modelBuilder.Entity<User>()
                .HasIndex(u => u.GitHubLogin)
                .IsUnique();
            // unique SessionToken
            modelBuilder.Entity<Session>()
                .HasIndex(s => s.SessionToken)
                .IsUnique();
            // UserId references Id
            modelBuilder.Entity<Session>()
            .HasOne(s => s.User)       // Session has one User
            .WithMany(u => u.Sessions) // User has many Sessions
            .HasForeignKey(s => s.UserId);

            modelBuilder.Entity<UserInfo>()
            .HasOne(ui => ui.User)       // UserInfo has one User
            .WithOne(u => u.UserInfo) // User has one UserInfo
            .HasForeignKey<UserInfo>(ui => ui.UserId);

            modelBuilder.Entity<Repository>()
            .HasOne(r => r.User)       // Repository has one User
            .WithMany(u => u.Repositories) // User has many Repositories
            .HasForeignKey(r => r.UserId);

            modelBuilder.Entity<ReviewComment>()
            .HasOne(rc => rc.Repository)       // ReviewComment has one Repository
            .WithMany(r => r.ReviewComments) // Repository has many ReviewComments
            .HasForeignKey(rc => rc.RepositoryId);

            modelBuilder.Entity<Classification>()
            .HasOne(c => c.ReviewComment)       // Classification has one ReviewComment
            .WithOne(rc => rc.Classification) // ReviewComment has zero or one Classification
            .HasForeignKey<Classification>(c => c.CommentId);

            // Force MySQL compatible DateTime format
            foreach (var entityType in modelBuilder.Model.GetEntityTypes())
            {
                var properties = entityType.GetProperties()
                    .Where(p => p.ClrType == typeof(System.DateTime) || p.ClrType == typeof(System.DateTime?));
                foreach (var property in properties)
                {
                    property.SetColumnType("datetime(6)");
                }
            }
        }
    }

    // A data model representing the user table in database
    public class User
    {
        [Key]
        public int Id { get; set; }
        public string GitHubLogin { get; set; } // unique value - error if two users with same login try to save
        public string Name { get; set; }
        public string ProfileUrl { get; set; }
        public DateTime CreatedAt {get; set; } = BeirutTimeConverter.TimeUtil.NowBeirut();

        // Navigation Properties
        public ICollection<Session> Sessions { get; set; }
        public UserInfo UserInfo { get; set; }
        public ICollection<Repository> Repositories { get; set; }
    }

    public class Session
    {
        [Key]
        public int Id {get; set; }
        public int UserId {get; set;}
        public User User { get; set; } // Navigation Property
        public string SessionToken {get; set;} // unique
        public string GithubToken {get; set;}
        public string  Scopes {get; set;}
        public DateTime CreatedAt {get; set;} = BeirutTimeConverter.TimeUtil.NowBeirut();
        // decide on expiration time -> never expires for now
        // public DateTime ExpiresAt {get; set;}
    }

    public class UserInfo
    {
        [Key]
        public int Id { get; set; }
        public int UserId { get; set; }
        public User User { get; set; } // Navigation Property
        public int PublicRepos { get; set; }
        public int PrivateRepos { get; set; }
        public DateTime LastUpdated { get; set; } = BeirutTimeConverter.TimeUtil.NowBeirut();
    }


    public class Repository
    {
        [Key]
        public int Id {get; set;}
        public int UserId {get; set;}
        public User User { get; set; } // Navigation Property
        public string Name {get; set;}
        public string FullName {get; set;}
        public string Type {get; set;}
        public string Status {get; set;} // active, disabled, archived
        public bool Selected {get; set;} = true; // selected or not for sync
        public DateTime LastSyncedAt {get; set;} = BeirutTimeConverter.TimeUtil.NowBeirut();
        public DateTime CreatedAt {get; set;}
        public ICollection<ReviewComment> ReviewComments { get; set; } // Navigation Property
    }

    public class ReviewComment
    {
        [Key]
        public int Id {get; set;}
        public int RepositoryId {get; set;}
        public Repository Repository { get; set; } // Navigation Property
        public long GithubCommentId {get; set;}
        public string CommentBody {get; set;}
        public string GivenBy {get; set;}
        public string PullRequestUrl {get; set;}
        public string FilePath {get; set;}
        public DateTime CreatedAt {get; set;} // data of comment creation
        public Classification Classification { get; set; } // Navigation Property
    }

    public class Classification
    {
        [Key]
        public int Id {get; set;}
        public int CommentId {get; set;} //FK
        public ReviewComment ReviewComment { get; set; } // Navigation Property
        public string Category {get; set;}
        public DateTime ClassifiedAt {get; set;} = BeirutTimeConverter.TimeUtil.NowBeirut();
    }
}