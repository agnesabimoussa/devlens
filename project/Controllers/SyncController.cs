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

        public SyncController(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        // 2. The listener endpoint
        [HttpPost("get-user")]
        public IActionResult GetUser([FromBody] UserSyncData data)
        {
            if (data == null) return BadRequest("No data received");
            
            // Just return the data back to confirm it was received
            return Ok(new { 
                success = true, 
                message = "Data received successfully by the backend!",
                receivedData = data 
            });
        }
    }
}