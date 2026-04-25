using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MySql.Data.MySqlClient;
using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using System.Collections.Generic;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

// to be implemented
// decide on db structure and store data properly
// encrypt the token do not store plain
namespace project.Controllers
{
    //Define a class to represent the data Axios will send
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

    [Route("api/[controller]")]
    public class SyncController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;

        public SyncController(IConfiguration configuration, AppDbContext context, HttpClient httpClient)
        {
            _configuration = configuration;
            _context = context;
            _httpClient = httpClient;
        }

        // 2. The listener endpoint
        [HttpPost("get-user")]
        public async Task<IActionResult> GetUser([FromBody] UserSyncData data)
        {
            if (data == null) return BadRequest("No data received");
            //create the user object
            var user = new User
            {
                GitHubLogin = data.Login,
                Name = data.Name,
                ProfileUrl = data.Profile,
                // PublicRepos = data.PublicRepos,
                // PrivateRepos = data.PrivateRepos,
                // Scopes = data.Scopes,
                // Token = data.Token // todo: encrypt this before saving in production
            };
            // Add to context and save
            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            var results = await GetResults(user.Id);
            return Ok(new { result = results });
        }

    find user in db, call apis, store results in db, frontend read from db (return results here for now)
        public async Task<IActionResult> GetResults(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound("User not found");
            var result = new List<object>();
            string token = user.Token;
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