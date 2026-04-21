using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using MySql.Data.MySqlClient;
using System;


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

        public SyncController(IConfiguration configuration, AppDbContext context)
        {
            _configuration = configuration;
            _context = context;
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
                Token = data.Token
            };

            // Add to context and save
            _context.Users.Add(user);
            _context.SaveChanges();

            return Ok(new { success = true, userId = user.Id });
        }
    }
}