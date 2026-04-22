using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MySql.Data.MySqlClient;
using System;
using System.Net.Http;


// i need to do three things
// get from /sync the user info
// process data
// return on /.results

namespace project.Controllers
{
    // 1. Define a class to represent the data Axios will send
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
        public IActionResult GetUser([FromBody] UserSyncData data)
        {
            if (data == null) return BadRequest("No data received");

            //create the user object
            var user = new User
            {
                GitHubLogin = data.Login,
                Name = data.Name,
                ProfileUrl = data.Profile,
                PublicRepos = data.PublicRepos,
                PrivateRepos = data.PrivateRepos,
                Scopes = data.Scopes,
                Token = data.Token // todo: encrypt this before saving in production
            };

            // Add to context and save
            _context.Users.Add(user);
            _context.SaveChanges();

            // api call: GET https://api.github.com/user/repos?visibility=all&affiliation=owner,collaborator,organization_member&per_page=100 -> fetch repos
            // api call: GET https://api.github.com/repos/{full_name}/pulls/comments?per_page=100&page={n} -> pull request comments for each repo
            // Headers:
            // Authorization: Bearer {token}
            // Accept: application/vnd.github+json
            // X-GitHub-Api-Version: 2022-11-28
            // User-Agent: DevLens
            return Ok("User data synced successfully");
        }

        
    }
}