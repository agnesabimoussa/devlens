using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Linq;
using System;

namespace project.Controllers
{
    // a function that returns data to display on dashboard
    public partial class SyncController : Controller
    {
        private static readonly Dictionary<string, string> TIPS = new()
        {
            { "NAMING", "Consider using more descriptive variable and function names to improve code readability." },
            { "LOGIC", "Review the logic in the function to ensure it correctly handles all edge cases." },
            { "PERFORMANCE", "Consider optimizing performance for better resource management." },
            { "SECURITY", "Ensure that user input is properly sanitized to prevent SQL injection." },
            { "STYLE", "Follow consistent coding style guidelines for better maintainability." },
            { "TEST", "Add unit tests to cover critical paths in the function." },
            { "DOCS", "Include comments and documentation to explain complex sections of the code." },
            { "NO ISSUES", "Great job! No issues found in your repositories." },
            { "UNKNOWN", "We were unable to classify the pull request comments received." }
        };

    
        [HttpPost("dashboard-data")]
        public async Task<IActionResult> GetDashboardData([FromBody] UserSessionToken data) {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions.AsNoTracking()
                .Include(s => s.User)
                    .ThenInclude(u => u.UserInfo)
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");

            var user = session.User;
            var name = user.GitHubLogin;
            var avatarUrl = user.ProfileUrl;

            // fetch status = active repos
            var total_repos = await _context.Repositories.AsNoTracking()
                .CountAsync(r => r.UserId == user.Id && r.Status == "active");
            
            var total_comments = await _context.ReviewComments.AsNoTracking()
                .CountAsync(rc => rc.Repository.UserId == user.Id);

            var repositorySyncDates = await _context.Repositories.AsNoTracking()
                .Where(r => r.UserId == user.Id)
                .Select(r => r.LastSyncedAt)
                .ToListAsync();

            var lastSyncedAt = repositorySyncDates.Any() 
                ? repositorySyncDates.Max() 
                : DateTime.MinValue;

            var syncedAtString = lastSyncedAt == DateTime.MinValue ? "Never" : lastSyncedAt.ToString("o");

             // top classification received accross all repos
            var topClassification = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id)
                .GroupBy(rc => rc.Classification.Category)
                .OrderByDescending(g => g.Count())
                .Select(g => g.Key)
                .FirstOrDefaultAsync();

            var totalNamingIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "NAMING")
                .CountAsync();
            var totalLogicIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "LOGIC")
                .CountAsync();
            var totalPerformanceIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "PERFORMANCE")
                .CountAsync();
            var totalSecurityIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "SECURITY")
                .CountAsync();
            var totalStyleIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "STYLE")
                .CountAsync();
            var totalTestIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "TEST")
                .CountAsync();
            var totalDocsIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Classification.Category == "DOCS")
                .CountAsync();
            var totalUnknownIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && (rc.Classification.Category == null || rc.Classification.Category == "UNKNOWN"))
                .CountAsync();

            if (topClassification == "NAMING")
                topClassification = "NAMING";
            else if (topClassification == "LOGIC")
                topClassification = "LOGIC";
            else if (topClassification == "PERFORMANCE")
                topClassification = "PERFORMANCE";
            else if (topClassification == "SECURITY")
                topClassification = "SECURITY";
            else if (topClassification == "STYLE")
                topClassification = "STYLE";
            else if (topClassification == "TEST")
                topClassification = "TEST";
            else if (topClassification == "DOCS")
                topClassification = "DOCS";
            else if (total_comments == 0)
                topClassification = "NO ISSUES";
            else
                topClassification = "UNKNOWN";

            return Ok(new {
                Name = name,
                AvatarUrl = avatarUrl,
                TotalRepos = total_repos,
                TotalComments = total_comments,
                TopClassification = topClassification,
                Tip = TIPS.ContainsKey(topClassification) ? TIPS[topClassification] : TIPS["UNKNOWN"],
                TotalNamingIssues = totalNamingIssues,
                TotalLogicIssues = totalLogicIssues,
                TotalPerformanceIssues = totalPerformanceIssues,
                TotalSecurityIssues = totalSecurityIssues,
                TotalStyleIssues = totalStyleIssues,
                TotalTestIssues = totalTestIssues,
                TotalDocsIssues = totalDocsIssues,
                TotalUnknownIssues = totalUnknownIssues,
                SyncedAt = lastSyncedAt == DateTime.MinValue ? "Never" : lastSyncedAt.ToString("o"),
            });
        }

        [HttpPost("comments-data")]
        public async Task<IActionResult> GetCommentsData([FromBody] UserSessionToken data) {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions.AsNoTracking()
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");

            var userId = session.User.Id;

            var repoData = await _context.Repositories
                .AsNoTracking()
                .Where(r => r.UserId == userId)
                .Select(r => new {
                    r.Name,
                    Comments = r.ReviewComments.Select(rc => rc.CommentBody).ToList()
                })
                .Where(r => r.Comments.Any()) // Only include repositories that have comments
                .ToListAsync();

            var repo_comments = repoData.ToDictionary(x => x.Name, x => x.Comments);

            return Ok(repo_comments);
        }

        [HttpPost("account-settings")]
        public async Task<IActionResult> GetAccountSettings([FromBody] UserSessionToken data) {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions.AsNoTracking()
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");

            var user = session.User;

            // Fetch account settings from the database
            var userinfo = await _context.UserInfos.AsNoTracking()
                .FirstOrDefaultAsync(ui => ui.UserId == user.Id);

            return Ok(new {
                Login = user.GitHubLogin,
                DisplayName = user.Name,
                PublicRepos = userinfo?.PublicRepos ?? 0,
                PrivateRepos = userinfo?.PrivateRepos ?? 0,
                LastSynced = userinfo?.LastUpdated.ToString("o") ?? "Never"
            });
        }

        [HttpPost("get-repositories")]
        public async Task<IActionResult> GetRepositories([FromBody] UserSessionToken data) {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions.AsNoTracking()
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");

            var userId = session.User.Id;

            var repositories = await _context.Repositories
                .AsNoTracking()
                .Where(r => r.UserId == userId)
                .Select(r => new {
                    Id = r.Id,
                    Name = r.Name,
                    Type = r.Type, // maps to r.Type in DB (public/private)
                    Status = r.Status // maps to r.Status in DB (active/disabled/archived)
                })
                .ToListAsync();

            return Ok(repositories);
        }

        [HttpPost("update-repositories")]
        public async Task<IActionResult> UpdateRepositories([FromBody] UpdateRepositoriesRequest request) {
            if (request == null || string.IsNullOrEmpty(request.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.SessionToken == request.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");

            var userId = session.User.Id;

            var old_repos = await _context.Repositories.Where(r => r.UserId == userId).ToListAsync();
            // delete repos that are not in the update list
            var updateRepoIds = request.Repositories.Select(r => r.Id).ToHashSet();
            var reposToDelete = old_repos.Where(r => !updateRepoIds.Contains(r.Id)).ToList();
            _context.Repositories.RemoveRange(reposToDelete);

            foreach (var repoUpdate in request.Repositories)
            {
                var repo = await _context.Repositories.FirstOrDefaultAsync(r => r.Id == repoUpdate.Id && r.UserId == userId);
                if (repo != null)
                {
                    repo.Type = repoUpdate.Type;
                    repo.Status = repoUpdate.Status;
                    repo.LastSyncedAt = DateTime.UtcNow;
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { Message = "Repositories updated successfully" });
        }

        [HttpPost("get-scopes")]
        public async Task<IActionResult> GetScopes([FromBody] UserSessionToken data) {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");

            var session = await _context.Sessions.AsNoTracking()
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);

            if (session == null || session.User == null)
                return Unauthorized("Invalid session token");
                // return array with each element without , instead
            return Ok(session.Scopes.Split(',').Select(s => s.Trim()).ToArray());
        }
    }
}