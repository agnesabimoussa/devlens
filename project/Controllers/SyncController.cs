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

// todo: encypt github token before log in db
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

        [HttpGet("check-session")]
        public async Task<IActionResult> CheckSession()
        {
            var sessionToken = _httpContextAccessor.HttpContext.Session.GetString("SessionToken");
            // check if session token exists in db
            var user = await _context.Sessions.FirstOrDefaultAsync(s => s.SessionToken == sessionToken);
            if (string.IsNullOrEmpty(sessionToken) || user == null)
            {
                return Ok(new { valid = false });
            }
            else
            {
                return Ok(new { valid = true, token = sessionToken });
            }
        }

        // case: login
       // retrieve user info, log in db, create session, get more info, log in db, return results
        [HttpPost("get-user")]
        public async Task<IActionResult> GetUser([FromBody] UserSyncData data)
        {
            if (data == null) return BadRequest("No data received");
            // Check if user already exists based on GitHubLogin
            var user = await _context.Users.FirstOrDefaultAsync(u => u.GitHubLogin == data.Login);
            if (user == null)
            {
                // Log new user in User table if they don't exist
                user = new User
                {
                    GitHubLogin = data.Login,
                    Name = data.Name,
                    ProfileUrl = data.Profile,
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }
            // log session in Session table
            var session = new Session{
                UserId = user.Id,
                SessionToken = Guid.NewGuid().ToString(),
                GithubToken = data.Token,
                Scopes = data.Scopes
            };
            _context.Sessions.Add(session);
            await _context.SaveChangesAsync();
            // Log session token in ASP.NET Core session state
            _httpContextAccessor.HttpContext.Session.SetString("SessionToken", session.SessionToken);
            var results = await GetResults(user.Id);
            return Ok(new { success = true , result = results });
        }

        // case: token
        [HttpPost("get-user")]
        public async Task<IActionResult> GetUser([FromBody] UserSessionToken data)
        {
            if (data == null) return BadRequest("No data received");
            // Check if user already exists based on GitHubLogin
            var user = await _context.Users.FirstOrDefaultAsync(u => u.GitHubLogin == data.Login);
            if (user == null)
            {
                // Log new user in User table if they don't exist
                user = new User
                {
                    GitHubLogin = data.Login,
                    Name = data.Name,
                    ProfileUrl = data.Profile,
                };
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }
            // log session in Session table
            var session = new Session{
                UserId = user.Id,
                SessionToken = Guid.NewGuid().ToString(),
                GithubToken = data.Token,
                Scopes = data.Scopes
            };
            _context.Sessions.Add(session);
            await _context.SaveChangesAsync();
            // Log session token in ASP.NET Core session state
            _httpContextAccessor.HttpContext.Session.SetString("SessionToken", session.SessionToken);
            var results = await GetResults(user.Id);
            return Ok(new { success = true , result = results });
        }

  // find user in db, call apis, store results in db, frontend read from db (return results here for now)
        public async Task<IActionResult> GetResults(int userId)
        {
            var token = await _context.Sessions.Where(s => s.UserId == userId).Select(s => s.GithubToken).FirstOrDefaultAsync();
            if (token == null) return NotFound("User not found");
            var result = new List<object>();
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
            // for each repo:
            // get full_name and private values
            // get all comments
            // store in db (todo)
            var repos = JsonConvert.DeserializeObject<List<dynamic>>(content);
            foreach (var repo in repos)
            {
                // Access repo name and type
                string repoName = repo.full_name;
                bool type = bool.Parse(repo.@private.ToString());
                // api call: GET https://api.github.com/repos/{full_name}/pulls/comments?per_page=100&page={n} -> pull request comments for each repo
                // for each repo, we need to fetch the comments and store in the database (repo name + comments)
                HttpResponseMessage commentsResponse = await _httpClient.GetAsync($"https://api.github.com/repos/{repoName}/pulls/comments?per_page=100");
                if (!commentsResponse.IsSuccessStatusCode)
                {
                    continue; // Skip failed repo fetches
                }
                string commentsContent = await commentsResponse.Content.ReadAsStringAsync();
                var comments = JsonConvert.DeserializeObject<List<dynamic>>(commentsContent);
                int pull_requests_count = 0;
                foreach (var comment in comments)
                {
                    string commentText = comment.body;
                    string authorName = comment.user.login;
                    string creationDate = comment.created_at;
                    pull_requests_count++;
                    // Now you have the data you need for your database
                    result.Add(new {
                        repo = repoName,
                        type = type ? "private" : "public",
                        comment = commentText,
                        author = authorName,
                        created_at = creationDate
                    });
                }
            }
            return Ok(result);
        }
    }
}