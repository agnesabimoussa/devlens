using System;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Threading;
using System.Threading.Tasks;

namespace project.Services.GitHub
{
    public sealed class GitHubPerTokenRateLimitHandler : DelegatingHandler
    {
        private static readonly TimeSpan AcquireTimeout = TimeSpan.FromSeconds(10);
        private readonly IGitHubRateLimiterStore _store;

        public GitHubPerTokenRateLimitHandler(IGitHubRateLimiterStore store)
        {
            _store = store;
        }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            // Rate limit by GitHub token. Prefer Authorization header "Bearer <token>".
            var token = ExtractBearerToken(request.Headers.Authorization);
            if (string.IsNullOrWhiteSpace(token))
            {
                // Some calls might be anonymous (public data); don't block them here.
                return await base.SendAsync(request, cancellationToken);
            }

            var limiter = _store.GetLimiterForToken(token);

            try
            {
                using var cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
                cts.CancelAfter(AcquireTimeout);

                var lease = await limiter.AcquireAsync(1, cts.Token);
                if (!lease.IsAcquired)
                {
                    return TooManyRequests();
                }
            }
            catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
            {
                // Timed out waiting for a permit.
                return TooManyRequests();
            }

            return await base.SendAsync(request, cancellationToken);
        }

        private static string ExtractBearerToken(AuthenticationHeaderValue authorization)
        {
            if (authorization == null) return string.Empty;
            if (!string.Equals(authorization.Scheme, "Bearer", StringComparison.OrdinalIgnoreCase)) return string.Empty;
            return authorization.Parameter ?? string.Empty;
        }

        private static HttpResponseMessage TooManyRequests()
        {
            var response = new HttpResponseMessage((HttpStatusCode)429);
            response.ReasonPhrase = "GitHub API rate limit exceeded";
            response.Headers.TryAddWithoutValidation("Retry-After", "60");
            return response;
        }
    }
}
