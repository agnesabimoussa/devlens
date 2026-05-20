using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.SemanticKernel.ChatCompletion;
using System.Collections.Generic;
using System.Net.Http;
using System.Threading.Tasks;
using System.Linq;
using System;

using project.Data;

namespace project.Controllers
{
    public class UserSessionToken
    {
        public string SessionToken { get; set; }
    }

    public class UpdateRepositoriesRequest
    {
        public string SessionToken { get; set; }
        public List<RepositoryUpdateDto> Repositories { get; set; }
    }

    public class RepositoryUpdateDto
    {
        public int Id { get; set; }
        public string Type { get; set; }
        public string Status { get; set; }
    }

    public class LoginRequest
    {
        public string GithubToken { get; set; }
    }

    public class LogoutRequest
    {
        public string SessionToken { get; set; }
    }

    public class UpdateTokenRequest
    {
        public string? SessionToken { get; set; }
        public string? GithubToken { get; set; }
    }

    [Route("api/sync")]
    [ApiController]
    public partial class SyncController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IChatCompletionService _chatCompletionService;

        public SyncController(IConfiguration configuration, AppDbContext context, IHttpClientFactory httpClientFactory, IHttpContextAccessor httpContextAccessor, IChatCompletionService chatCompletionService)
        {
            // constructor injection to receive the service in controller
            _configuration = configuration;
            _context = context;
            _httpClient = httpClientFactory.CreateClient("GitHubApi");
            _httpContextAccessor = httpContextAccessor;
            _chatCompletionService = chatCompletionService;
        }

        // get request to retrieve user info based on session token (read only operation)
        // check if user has a session or needs a new one
        [HttpGet("check-session")]
        public async Task<IActionResult> CheckSession()
        {
            try
            {
                var sessionToken = _httpContextAccessor.HttpContext.Session.GetString("SessionToken");
                if (string.IsNullOrEmpty(sessionToken))
                {
                    return Ok(new { valid = false, reason = "No session token in cookies" });
                }

                var session = await _context.Sessions.AsNoTracking().FirstOrDefaultAsync(s => s.SessionToken == sessionToken);
                if (session == null)
                {
                    _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                    return Ok(new { valid = false, reason = "Session not found in database" });
                }

                return Ok(new { valid = true, session_token = sessionToken });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = "Internal Server Error"});
            }
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout([FromBody] LogoutRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.SessionToken))
                return BadRequest("No session token received");

            try
            {
                var session = await _context.Sessions.FirstOrDefaultAsync(s => s.SessionToken == request.SessionToken);
                if (session == null)
                {
                    return NotFound("Session not found");
                }
                var user = await _context.Users.FindAsync(session.UserId);
                _context.Sessions.Remove(session);
                await _context.SaveChangesAsync();
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                if (user == null)
                {
                    return NotFound("User not found for the session");
                }
                // remove user and all related info to them
                // users table
                _context.Users.Remove(user);
                // userinfo table
                var userInfo = await _context.UserInfos.FirstOrDefaultAsync(ui => ui.UserId
                    == user.Id);
                if (userInfo != null)                {
                    _context.UserInfos.Remove(userInfo);
                }
                // repositories table
                var repositories = await _context.Repositories.Where(r => r.UserId == user.Id).ToListAsync();
                _context.Repositories.RemoveRange(repositories);
                // reviewcomments table
                var repoIds = repositories.Select(r => r.Id).ToList();
                var reviewComments = await _context.ReviewComments.Where(rc => repoIds.Contains(rc.RepositoryId)).ToListAsync();
                _context.ReviewComments.RemoveRange(reviewComments);
                // classifications table
                var commentIds = reviewComments.Select(rc => rc.Id).ToList();
                var classifications = await _context.Classifications.Where(c => commentIds.Contains(c.CommentId)).ToListAsync();
                _context.Classifications.RemoveRange(classifications);
                await _context.SaveChangesAsync();
                return Ok(new { message = "Logout successful" });
            }
            catch (Exception)
            {
                return StatusCode(500, new { error = "Internal Server Error"});
            }
        }
    }
}
