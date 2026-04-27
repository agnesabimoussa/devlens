using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.SemanticKernel.ChatCompletion;
using System.Net.Http;
using System.Threading.Tasks;
using System.Linq;
using System;

namespace project.Controllers
{
    public class UserSessionToken
    {
        public string SessionToken { get; set; }
    }

    public class LoginRequest
    {
        public string GithubToken { get; set; }
    }

    [Route("api/[controller]")]
    public partial class SyncController : Controller
    {
        private readonly IConfiguration _configuration;
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IChatCompletionService _chatCompletionService;

        public SyncController(IConfiguration configuration, AppDbContext context, HttpClient httpClient, IHttpContextAccessor httpContextAccessor, IChatCompletionService chatCompletionService)
        {
            _configuration = configuration;
            _context = context;
            _httpClient = httpClient;
            _httpContextAccessor = httpContextAccessor;
            _chatCompletionService = chatCompletionService;
        }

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
                return StatusCode(500, new { error = "Internal Server Error", details = ex.Message, stack = ex.StackTrace });
            }
        }
    }
}