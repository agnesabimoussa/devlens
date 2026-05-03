using System;
using System.Collections.Concurrent;
using System.Threading.RateLimiting;

namespace project.Services.GitHub
{
    public interface IGitHubRateLimiterStore
    {
        RateLimiter GetLimiterForToken(string token);
    }

    public sealed class GitHubRateLimiterStore : IGitHubRateLimiterStore, IDisposable
    {
        private static readonly TimeSpan Window = TimeSpan.FromHours(1);
        private const int PermitLimit = 4500; // GitHub's per-token/hour REST API limit (with buffer)

        private readonly ConcurrentDictionary<string, RateLimiter> _limiters = new();

        public RateLimiter GetLimiterForToken(string token)
        {
            if (string.IsNullOrWhiteSpace(token))
                throw new ArgumentException("Token is required for rate limiting.", nameof(token));

            return _limiters.GetOrAdd(token, _ => CreateLimiter());
        }

        private static RateLimiter CreateLimiter()
        {
            // Sliding window approximates GitHub's hourly rolling window well.
            return new SlidingWindowRateLimiter(new SlidingWindowRateLimiterOptions
            {
                PermitLimit = PermitLimit,
                Window = Window,
                SegmentsPerWindow = 60,
                QueueProcessingOrder = QueueProcessingOrder.OldestFirst,
                QueueLimit = 0,
                AutoReplenishment = true
            });
        }

        public void Dispose()
        {
            foreach (var limiter in _limiters.Values)
            {
                limiter.Dispose();
            }
        }
    }
}

