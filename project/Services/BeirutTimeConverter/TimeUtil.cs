using System;

namespace project.Services.BeirutTimeConverter
{
    public static class TimeUtil
    {
        private static TimeZoneInfo GetBeirutTimeZone()
        {
            // Linux/macOS
            try { return TimeZoneInfo.FindSystemTimeZoneById("Asia/Beirut"); } catch { }

            // Windows
            try { return TimeZoneInfo.FindSystemTimeZoneById("Middle East Standard Time"); } catch { }

            // Fallback to local machine timezone if neither id exists
            return TimeZoneInfo.Local;
        }

        public static DateTime NowBeirut()
        {
            var tz = GetBeirutTimeZone();
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz);
        }

        public static DateTime FromUtcToBeirut(DateTime utc)
        {
            var tz = GetBeirutTimeZone();
            var normalizedUtc = utc.Kind == DateTimeKind.Utc ? utc : DateTime.SpecifyKind(utc, DateTimeKind.Utc);
            return TimeZoneInfo.ConvertTimeFromUtc(normalizedUtc, tz);
        }
    }
}

