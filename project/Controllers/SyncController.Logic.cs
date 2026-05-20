using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using System.Globalization;
using Newtonsoft.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using project.Data;
using project.Services.BeirutTimeConverter;

namespace project.Controllers
{
    // token authentication
    public partial class SyncController : Controller
    {
        private static readonly IReadOnlyList<string> ValidCategories = new List<string>
        {
            "NAMING", "LOGIC", "PERFORMANCE", "SECURITY", "STYLE", "TEST", "DOCS", "UNKNOWN"
        };

        private void ConfigureGitHubHeaders(string githubToken)
        {
            _httpClient.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", githubToken);

            _httpClient.DefaultRequestHeaders.Accept.Clear();
            _httpClient.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/vnd.github+json"));

            if (_httpClient.DefaultRequestHeaders.Contains("X-GitHub-Api-Version"))
            {
                _httpClient.DefaultRequestHeaders.Remove("X-GitHub-Api-Version");
            }
            _httpClient.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");

            if (!_httpClient.DefaultRequestHeaders.Contains("User-Agent"))
            {
                _httpClient.DefaultRequestHeaders.Add("User-Agent", "DevLens");
            }
        }
        

        // Post request because we are sending data to the server
        [HttpPost("login")]
        // asynchronous task because we will be making async calls to GitHub API and database
        // IActionResult because we want to return different types of responses (Ok, BadRequest, Unauthorized, etc.)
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
            ConfigureGitHubHeaders(githubToken);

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

            var user = await _context.Users.FirstOrDefaultAsync(u => u.GitHubLogin == login);
            if (user == null)
            {
                user = new User
                {
                    GitHubLogin = login,
                    Name = name,
                    ProfileUrl = profile
                };
                // linq to add user to db and save changes
                _context.Users.Add(user);
                await _context.SaveChangesAsync();
            }

            // Delete all previous sessions for this user before creating a new one
            var userSessions = await _context.Sessions.Where(s => s.UserId == user.Id).ToListAsync();
            if (userSessions.Any())
            {
                _context.Sessions.RemoveRange(userSessions);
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
                session_token = finalSession.SessionToken
            });
        }

        [HttpPost("update-token")]
        public async Task<IActionResult> UpdateToken([FromBody] UpdateTokenRequest request)
        {
            if (request == null)
                return BadRequest("Payload is null");
                
            if (string.IsNullOrEmpty(request.SessionToken))
                return BadRequest("SessionToken is missing in payload");

            var session = await _context.Sessions.FirstOrDefaultAsync(s => s.SessionToken == request.SessionToken);
            if (session == null)
                return Unauthorized("Invalid session");

            // Validate new token with GitHub
            ConfigureGitHubHeaders(request.GithubToken);

            HttpResponseMessage response = await _httpClient.GetAsync("https://api.github.com/user");
            if (!response.IsSuccessStatusCode)
                return StatusCode((int)response.StatusCode, "Failed to validate new GitHub token");

            string scopes = response.Headers.Contains("X-OAuth-Scopes") 
                ? response.Headers.GetValues("X-OAuth-Scopes").FirstOrDefault() 
                : "";

            if (string.IsNullOrEmpty(scopes) || !scopes.Contains("read:user"))
                return BadRequest("Token must have read:user scope");

            // Update session with new token and scopes
            session.GithubToken = request.GithubToken;
            session.Scopes = scopes;
            await _context.SaveChangesAsync();

            return await GetResults(session.UserId, session.SessionToken);
        }
        

        // get info based on the session token
        // post request because we are sending data to the server
        [HttpPost("get-user")]
        public async Task<IActionResult> GetUser([FromBody] UserSessionToken data)
        {
            if (data == null || string.IsNullOrEmpty(data.SessionToken))
                return BadRequest("No session token received");
            
            // Find session and include User details
            var session = await _context.Sessions
                .FirstOrDefaultAsync(s => s.SessionToken == data.SessionToken);
            
            if (session == null)
            {
                // If token is invalid/not found, clear the session cookie
                _httpContextAccessor.HttpContext.Session.Remove("SessionToken");
                return Unauthorized("Session expired or invalid. Please login again.");
            }

            // Verify the user exists
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == session.UserId);
            if (user == null)
            {
                return NotFound("User associated with this session no longer exists.");
            }

            try
            {
                // Update internal HTTP session just in case
                _httpContextAccessor.HttpContext.Session.SetString("SessionToken", session.SessionToken);
                
                // Execute the full sync and return results
                return await GetResults(user.Id, session.SessionToken);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred during synchronization: {ex.Message}");
            }
        }

        // find user in db, call apis, store results in db, frontend read from db (return results here for now)
        // USER ID, SESSION
        public async Task<IActionResult> GetResults(int userId, string sessionToken)
        {
            var syncStartedAtBeirut = TimeUtil.NowBeirut();

            // Clean up old data for this user to prevent table exhaustion
            var oldRepos = await _context.Repositories.Where(r => r.UserId == userId).ToListAsync();
            if (oldRepos.Any())
            {
                var repoIds = oldRepos.Select(r => r.Id).ToList();
                // Delete comments associated with these repos
                var oldComments = await _context.ReviewComments.Where(c => repoIds.Contains(c.RepositoryId)).ToListAsync();
                if (oldComments.Any())
                {
                    var oldCommentIds = oldComments.Select(c => c.Id).ToList();
                    var oldClassifications = await _context.Classifications.Where(cl => oldCommentIds.Contains(cl.CommentId)).ToListAsync();
                    _context.Classifications.RemoveRange(oldClassifications);
                }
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

            // Headers configuration
            ConfigureGitHubHeaders(token);

            // api call: GET https://api.github.com/user/repos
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
            var lastYearCutoff = DateTime.UtcNow.AddYears(-1);

            foreach (var repo in repos)
            {
                string creationDate = repo.created_at;
                var repoCreatedUtc = DateTime.Parse(creationDate, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal);

                // Only sync repositories created in the last year to avoid API limit exhaustion
                if (repoCreatedUtc < lastYearCutoff) continue;

                string repoName = repo.name;
                string repoFullName = repo.full_name;
                bool isPrivate = bool.Parse(repo.@private.ToString());
                string status = "active";
                bool archived = bool.Parse(repo.archived.ToString());
                bool disabled = bool.Parse(repo.disabled.ToString());
                
                if (archived) status = "archived";
                else if (disabled) status = "disabled";

                var repository = new Repository{
                    UserId = userId,
                    Name = repoName,
                    FullName = repoFullName,
                    Type = isPrivate ? "private" : "public",
                    Status = status,
                    LastSyncedAt = syncStartedAtBeirut,
                    CreatedAt = TimeUtil.FromUtcToBeirut(repoCreatedUtc)
                };
                
                _context.Repositories.Add(repository);
                await _context.SaveChangesAsync();

                // Fetch comments
                HttpResponseMessage commentsResponse = await _httpClient.GetAsync($"https://api.github.com/repos/{repoFullName}/pulls/comments?per_page=100");
                if (!commentsResponse.IsSuccessStatusCode) continue;

                string commentsContent = await commentsResponse.Content.ReadAsStringAsync();
                if (string.IsNullOrWhiteSpace(commentsContent) || commentsContent == "[]") continue;

                var comments = JsonConvert.DeserializeObject<List<dynamic>>(commentsContent);
                foreach (var comment in comments)
                {
                    string commentBody = comment?.body?.ToString() ?? string.Empty;

                    // log comment
                    var reviewComment = new ReviewComment{
                        RepositoryId = repository.Id,
                        GithubCommentId = comment.id,
                        CommentBody = commentBody,
                        GivenBy = comment.user.login,
                        PullRequestUrl = comment.pull_request_url,
                        FilePath = comment.path,
                        CreatedAt = TimeUtil.FromUtcToBeirut(DateTime.Parse(comment.created_at?.ToString() ?? string.Empty, CultureInfo.InvariantCulture, DateTimeStyles.AdjustToUniversal | DateTimeStyles.AssumeUniversal))
                    };
                    _context.ReviewComments.Add(reviewComment);
                    await _context.SaveChangesAsync();
                    // log classification of comment
                    var classification = new Classification
                    {
                        CommentId = reviewComment.Id,
                        Category = await ClassifyComment(commentBody)
                    };
                    _context.Classifications.Add(classification);
                    await _context.SaveChangesAsync();
                }
            }
            
            // Final stats calculation
            var db_public_repos = await _context.Repositories.Where(r => r.UserId == userId && r.Type == "public").CountAsync();
            var db_private_repos = await _context.Repositories.Where(r => r.UserId == userId && r.Type == "private").CountAsync();

            // Use Upsert logic for UserInfo to prevent duplicate key exceptions
            var existingUserInfo = await _context.UserInfos.FirstOrDefaultAsync(ui => ui.UserId == userId);
            if (existingUserInfo != null)
            {
                existingUserInfo.PublicRepos = db_public_repos;
                existingUserInfo.PrivateRepos = db_private_repos;
                existingUserInfo.LastUpdated = syncStartedAtBeirut;
            }
            else
            {
                var user_info = new UserInfo
                {
                    UserId = userId,
                    PublicRepos = db_public_repos,
                    PrivateRepos = db_private_repos,
                    LastUpdated = syncStartedAtBeirut
                };
                _context.UserInfos.Add(user_info);
            }
            await _context.SaveChangesAsync();

            return Ok("Sync completed successfully.");
        }

        public async Task<string> ClassifyComment(string body)
        {
            if (string.IsNullOrWhiteSpace(body)) return "UNKNOWN";

            string systemInstructions = @"
                You are an expert software engineer analyzing code review comments.
                Classify the comment into EXACTLY one of these categories:
                NAMING, LOGIC, PERFORMANCE, SECURITY, STYLE, TEST, DOCS, UNKNOWN.
                
                Reply ONLY with the category name in UPPERCASE.";

            var chatHistory = new ChatHistory(systemInstructions);
            chatHistory.AddUserMessage(body);

            try
            {
                var settings = new PromptExecutionSettings { FunctionChoiceBehavior = null };
                var result = await _chatCompletionService.GetChatMessageContentAsync(chatHistory, settings);
                
                string content = result?.Content?.Trim().ToUpper() ?? "UNKNOWN";
                
                // Validate if content is one of the allowed categories
                return ValidCategories.Contains(content) ? content : "UNKNOWN";
            }
            catch (Exception ex)
            {
                // Temporarily log the error to console to see it in Railway logs
                Console.WriteLine($"[Groq LLM Error]: {ex.Message}");
                if (ex.InnerException != null) Console.WriteLine($"[Inner Error]: {ex.InnerException.Message}");
                return "UNKNOWN";
            }
        }
    }
}
