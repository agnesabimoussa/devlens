using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MySql.Data.MySqlClient;
using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Xml;
using System.ComponentModel.Design;

// todo: encrypt github token before log in db
namespace project.Controllers
{
    //Define a class to represent the data Axios will send
    // case: login
    public class UserSyncData
    {
        public string Token { get; set; }
        public string Scopes { get; set; }
        public int PublicRepos { get; set; }
        public int PrivateRepos { get; set; }
        public string Login { get; set; }
        public string Name { get; set; }
        public string Profile { get; set; }
    }
    // case: user has a session
    public class UserSessionToken
    {
        public string SessionToken { get; set; }
    }

    public class LoginRequest
    {
        public string GithubToken { get; set; }
    }

    [Route("api/[controller]")]
    public class SyncController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public SyncController(IConfiguration configuration, AppDbContext context, HttpClient httpClient, IHttpContextAccessor httpContextAccessor)
        {
            _configuration = configuration;
            _context = context;
            _httpClient = httpClient;
            _httpContextAccessor = httpContextAccessor;
        }

        // check if user has a session or needs a new one
        [HttpGet("check-session")]
        public async Task<IActionResult> CheckSession()
        {
            var sessionToken = _httpContextAccessor.HttpContext.Session.GetString("SessionToken");
            var session = await _context.Sessions.AsNoTracking().FirstOrDefaultAsync(s => s.SessionToken == sessionToken);
            if (string.IsNullOrEmpty(sessionToken) || session == null)
            {
                if (session == null)
            {
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
            }
                return Ok(new { valid = false });
            }
            return Ok(new { valid = true, token = sessionToken });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest payload)
        {
            if (payload == null || string.IsNullOrEmpty(payload.GithubToken)) 
                return BadRequest("Token is required");
            
            string githubToken = payload.GithubToken;

            // first check if user is already in db -> in that case only remove old session and create a new session
            // this avoids validating a token twice -> limits exhaustion
            var oldSessions = await _context.Sessions.Where(s => s.GithubToken == githubToken).ToListAsync();
            if (oldSessions.Any())
            {
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                _context.Sessions.RemoveRange(oldSessions);
                await _context.SaveChangesAsync();
            }

            // Headers:
            // Authorization: Bearer token
            // Accept: application/vnd.github+json
            // X-GitHub-Api-Version: 2022-11-28
            // User-Agent: DevLens
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", githubToken);
            _httpClient.DefaultRequestHeaders.Accept.Clear();
            _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
            _httpClient.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");
            if (!_httpClient.DefaultRequestHeaders.Contains("User-Agent"))
            {
                _httpClient.DefaultRequestHeaders.Add("User-Agent", "DevLens");
            }

            // call endpoint: https://api.github.com/user -> validate token
            HttpResponseMessage response = await _httpClient.GetAsync("https://api.github.com/user");
            
            // check if failed or succeeded, in case failed, return error message
            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode, "Failed to validate GitHub token");
            }

            // get response items
            string content = await response.Content.ReadAsStringAsync();
            var userInfo = JsonConvert.DeserializeObject<dynamic>(content);

            // validate scopes from response headers
            string scopes = response.Headers.Contains("X-OAuth-Scopes") 
                ? response.Headers.GetValues("X-OAuth-Scopes").FirstOrDefault() 
                : "";

            if (string.IsNullOrEmpty(scopes) || !scopes.Contains("read:user"))
            {
                return BadRequest("Token must have read:user scope in order to access your information");
            }

            // log user in db
            string login = (string)userInfo.login;
            string name = (string)userInfo.name;
            string profile = (string)userInfo.avatar_url;
            int publicRepos = (int?)userInfo.public_repos ?? 0;
            int privateRepos = (int?)userInfo.total_private_repos ?? 0;

            var user = await _context.Users.FirstOrDefaultAsync(u => u.GitHubLogin == login);
            if (user == null)
            {
                user = new User
                {
                    GitHubLogin = login,
                    Name = name,
                    ProfileUrl = profile
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            // create a session and log in db
            var finalSession = new Session
            {
                UserId = user.Id,
                SessionToken = Guid.NewGuid().ToString(),
                GithubToken = githubToken,
                Scopes = scopes
            };
            _context.Sessions.Add(finalSession);
            await _context.SaveChangesAsync();

            _httpContextAccessor.HttpContext.Session.SetString("SessionToken", finalSession.SessionToken);

            return Ok(new {
                message = "Login successful",
                token = finalSession.SessionToken,
                userInfo = new {
                    token = githubToken,
                    login,
                    name,
                    profile,
                    public_repos = publicRepos,
                    private_repos = privateRepos,
                }
            });
        }

        // case: login
       // log user and session in db, call the function that does the work
        [HttpPost("get-user")]
        public async Task<IActionResult> GetUser([FromBody] UserSyncData data)
        {
            if (data == null) return BadRequest("No data received");
            
            // Check if user already exists based on GitHubLogin
            var user = await _context.Users.FirstOrDefaultAsync(u => u.GitHubLogin == data.Login);
            if (user == null)
            {
                // Delete stale session cookie if user doesn't exist
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                
                user = new User
                {
                    GitHubLogin = data.Login,
                    Name = data.Name,
                    ProfileUrl = data.Profile,
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            // Find OR Create session
            var session = await _context.Sessions.FirstOrDefaultAsync(s => s.GithubToken == data.Token);
            
            if (session == null)
            {
                session = new Session
                {
                    UserId = user.Id,
                    SessionToken = Guid.NewGuid().ToString(),
                    GithubToken = data.Token,
                    Scopes = data.Scopes
                };
                _context.Sessions.Add(session);
                await _context.SaveChangesAsync();
            }
            else
            {
                // Ensure session is linked to correct user and update scopes
                session.UserId = user.Id;
                session.Scopes = data.Scopes;
                await _context.SaveChangesAsync();
            }

            _httpContextAccessor.HttpContext.Session.SetString("SessionToken", session.SessionToken);
            return await GetResults(user.Id, session.SessionToken);
        }

        // case: token
        // receive token
        // get UserId that has this token
        // call GetResults with UserId
        [HttpPost("get-user-from-token")]
        public async Task<IActionResult> GetUserFromToken([FromBody] UserSessionToken data)
        {
            if (data == null) return BadRequest("No data received");
            var session = await _context.Sessions.AsNoTracking().FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);
            if (session == null)
            {
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                return NotFound("Session not found");
            }
            // query to get the UserId that has this token
            var userId = session.UserId;
            // log new repos info in db (refetch)
            // error here, fix later
            // idea: save user info when you fetch from the first api in getResults
            // var user_info = new UserInfos{
            //     UserId = userId,
            //     PublicRepos = data.PublicRepos,
            //     PrivateRepos = data.PrivateRepos
            // };
            // _context.UserInfos.Add(user_info);
            // await _context.SaveChangesAsync();
            return await GetResults(userId, session.SessionToken);
        }

  // find user in db, call apis, store results in db, frontend read from db (return results here for now)
  // USER ID, SESSION
        public async Task<IActionResult> GetResults(int userId, string sessionToken)
        {
            // Clean up old data for this user to prevent table exhaustion
            var oldRepos = await _context.Repositories.Where(r => r.UserId == userId).ToListAsync();
            if (oldRepos.Any())
            {
                var repoIds = oldRepos.Select(r => r.Id).ToList();
                // Delete comments associated with these repos
                var oldComments = await _context.ReviewComments.Where(c => repoIds.Contains(c.RepositoryId)).ToListAsync();
                _context.ReviewComments.RemoveRange(oldComments);
                // Delete the repos themselves
                _context.Repositories.RemoveRange(oldRepos);
            }
            // Delete specific user info (like stats/metadata) associated with the user
            var oldUserInfo = await _context.UserInfos.Where(ui => ui.UserId == userId).ToListAsync();
            _context.UserInfos.RemoveRange(oldUserInfo);
            await _context.SaveChangesAsync();

            // Fetch fresh data
            var token = await _context.Sessions.Where(s => s.UserId == userId && s.SessionToken == sessionToken).Select(s => s.GithubToken).FirstOrDefaultAsync();
            if (token == null) {
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                return NotFound("User not found");
            }
            // todo: remove old user info and repositories and review comments related to them for this user id
                var old_repos = await _context.Repositories.Where(r => r.UserId == userId).ToListAsync();
                _context.Repositories.RemoveRange(old_repos);
                var old_user_info = await _context.UserInfos.Where(u => u.UserId == userId).ToListAsync();
                _context.UserInfos.RemoveRange(old_user_info);
                await _context.SaveChangesAsync();
            // Headers:
            // Authorization: Bearer {token}
            // Accept: application/vnd.github+json
            // X-GitHub-Api-Version: 2022-11-28
            // User-Agent: DevLens
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
            _httpClient.DefaultRequestHeaders.Accept.Clear();
            _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
            _httpClient.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");
            if (!_httpClient.DefaultRequestHeaders.Contains("User-Agent"))
            {
                _httpClient.DefaultRequestHeaders.Add("User-Agent", "DevLens");
            }
            // api call: GET https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100 -> fetch repos
            HttpResponseMessage response = await _httpClient.GetAsync("https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100");
            if (!response.IsSuccessStatusCode)
            {
                return StatusCode((int)response.StatusCode, "Failed to fetch repositories from GitHub");
            }
            string content = await response.Content.ReadAsStringAsync();
            if (string.IsNullOrWhiteSpace(content) || content == "[]")
            {
                return Ok("No repositories found for this user.");
            }
            // for each repo get comments
            var repos = JsonConvert.DeserializeObject<List<dynamic>>(content);
            foreach (var repo in repos)
            {
                // Access repo name, type and creation date
                string repoName = repo.name;
                string repoFullName = repo.full_name;
                bool type = bool.Parse(repo.@private.ToString());
                string creationDate = repo.created_at;
                string status = "active";
                bool archived = bool.Parse(repo.archived.ToString());
                bool disabled = bool.Parse(repo.disabled.ToString());
                if (archived) {
                    status = "archived";
                } else if (disabled) {
                    status = "disabled";
                }
                var repository = new Repository{
                    UserId = userId,
                    Name = repoName,
                    FullName = repoFullName,
                    Type = type ? "private" : "public",
                    Status = status,
                    CreatedAt = DateTime.Parse(creationDate)
                };
                // log repo in db
                _context.Repositories.Add(repository);
                await _context.SaveChangesAsync();

                // api call: GET https://api.github.com/repos/{full_name}/pulls/comments?per_page=100&page={n} -> pull request comments for each repo
                // for each repo, we need to fetch the comments and store in the database
                HttpResponseMessage commentsResponse = await _httpClient.GetAsync($"https://api.github.com/repos/{repoName}/pulls/comments?per_page=100");
                if (!commentsResponse.IsSuccessStatusCode )
                {
                    continue; // Skip failed repo fetches
                }
                string commentsContent = await commentsResponse.Content.ReadAsStringAsync();
                if (string.IsNullOrWhiteSpace(commentsContent) || commentsContent == "[]")
                {
                    continue; // No comments for this repo
                }
                var comments = JsonConvert.DeserializeObject<List<dynamic>>(commentsContent);
                foreach (var comment in comments)
                {
                    var review_comment = new ReviewComment{
                        RepositoryId = repository.Id,
                        GithubCommentId = comment.id,
                        CommentBody = comment.body,
                        GivenBy = comment.user.login,
                        PullRequestUrl = comment.pull_request_url,
                        FilePath = comment.path,
                        CreatedAt = comment.created_at
                    };
                    // log comment in db
                    _context.ReviewComments.Add(review_comment);
                    await _context.SaveChangesAsync();
                }
            }
            
            // Calculate repo counts directly from the database
            var db_public_repos = await _context.Repositories
                .Where(r => r.UserId == userId && r.Type == "public")
                .CountAsync();
            
            var db_private_repos = await _context.Repositories
                .Where(r => r.UserId == userId && r.Type == "private")
                .CountAsync();

            // log user info in db
            var user_info = new UserInfo{
                UserId = userId,
                PublicRepos = db_public_repos,
                PrivateRepos = db_private_repos
            };
            _context.UserInfos.Add(user_info);
            await _context.SaveChangesAsync();
            return Ok("Sync completed successfully.");
        }
    }
}