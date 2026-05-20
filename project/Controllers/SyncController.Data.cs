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

    // post because we are sending data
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
                .CountAsync(r => r.UserId == user.Id && r.Status == "active" && r.Selected);
            
            var total_comments = await _context.ReviewComments.AsNoTracking()
                .CountAsync(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected);

            // Keep "Last synced" consistent with Settings page (UserInfos.LastUpdated).
            // Fallback to repositories' LastSyncedAt if UserInfo is missing for any reason.
            var lastSyncedAt = session.User?.UserInfo?.LastUpdated ?? DateTime.MinValue;
            if (lastSyncedAt == DateTime.MinValue)
            {
                lastSyncedAt = await _context.Repositories.AsNoTracking()
                    .Where(r => r.UserId == user.Id && r.Selected)
                    .Select(r => (DateTime?)r.LastSyncedAt)
                    .MaxAsync() ?? DateTime.MinValue;
            }

            var syncedAtString = lastSyncedAt == DateTime.MinValue
                ? "Never"
                : DateTime.SpecifyKind(lastSyncedAt, DateTimeKind.Utc).ToString("o");

             // top classification received accross all repos
            var topClassification = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected)
                .GroupBy(rc => rc.Classification.Category)
                .OrderByDescending(g => g.Count())
                .Select(g => g.Key)
                .FirstOrDefaultAsync();

            var totalNamingIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "NAMING")
                .CountAsync();
            var totalLogicIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "LOGIC")
                .CountAsync();
            var totalPerformanceIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "PERFORMANCE")
                .CountAsync();
            var totalSecurityIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "SECURITY")
                .CountAsync();
            var totalStyleIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "STYLE")
                .CountAsync();
            var totalTestIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "TEST")
                .CountAsync();
            var totalDocsIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && rc.Classification.Category == "DOCS")
                .CountAsync();
            var totalUnknownIssues = await _context.ReviewComments.AsNoTracking()
                .Where(rc => rc.Repository.UserId == user.Id && rc.Repository.Selected && (rc.Classification.Category == null || rc.Classification.Category == "UNKNOWN"))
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
                .Where(r => r.UserId == userId && r.Selected)
                .Select(r => new {
                    r.Name,
                    Comments = r.ReviewComments
                        .OrderByDescending(rc => rc.CreatedAt)
                        .Select(rc => new {
                            Body = rc.CommentBody,
                            GivenBy = rc.GivenBy,
                            PullRequestUrl = rc.PullRequestUrl,
                            FilePath = rc.FilePath,
                            CreatedAt = DateTime.SpecifyKind(rc.CreatedAt, DateTimeKind.Utc).ToString("o"),
                            GithubCommentId = rc.GithubCommentId
                        })
                        .ToList()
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
                LastSynced = userinfo == null
                    ? "Never"
                    : DateTime.SpecifyKind(userinfo.LastUpdated, DateTimeKind.Utc).ToString("o")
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
                    Type = r.Type,
                    Status = r.Status,
                    Selected = r.Selected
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

            // Get all user repos
            var allRepos = await _context.Repositories.Where(r => r.UserId == userId).ToListAsync();
            
            // Extract IDs of repos to be excluded (deselected)
            var excludedIds = request.Repositories.Select(r => r.Id).ToList();

            foreach (var repo in allRepos)
            {
                // If it's in the excluded list, set Selected to false, otherwise true
                repo.Selected = !excludedIds.Contains(repo.Id);
            }
            
            await _context.SaveChangesAsync();

            // Return updated list
            var updatedRepositories = allRepos.Select(r => new {
                Id = r.Id,
                Name = r.Name,
                Type = r.Type,
                Status = r.Status,
                Selected = r.Selected
            }).ToList();

            return Ok(updatedRepositories);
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
