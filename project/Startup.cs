using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.EntityFrameworkCore;
using Microsoft.SemanticKernel;
using Microsoft.SemanticKernel.ChatCompletion;
using Microsoft.Extensions.Hosting;
using project.Services.GitHub;

namespace project
{
    public class Startup
    {
        private readonly IWebHostEnvironment _env;

        public Startup(IWebHostEnvironment env)
        {
            _env = env;
            var builder = new ConfigurationBuilder()
                .SetBasePath(env.ContentRootPath)
                .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
                .AddJsonFile($"appsettings.{env.EnvironmentName}.json", optional: true)
                .AddEnvironmentVariables();
            Configuration = builder.Build();
        }

        public IConfigurationRoot Configuration { get; }

        // This method gets called by the runtime. Use this method to add services to the container.
        public void ConfigureServices(IServiceCollection services)
        {
            services.AddMvc(options => options.EnableEndpointRouting = false);

            // GitHub API outbound client + per-token throttling (5,000 requests/hour per token).
            services.AddSingleton<IGitHubRateLimiterStore, GitHubRateLimiterStore>();
            services.AddTransient<GitHubPerTokenRateLimitHandler>();
            services.AddHttpClient("GitHubApi", client =>
            {
                client.BaseAddress = new Uri("https://api.github.com/");
                client.DefaultRequestHeaders.Accept.Clear();
                client.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
                client.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");
                client.DefaultRequestHeaders.UserAgent.ParseAdd("DevLens");
            }).AddHttpMessageHandler<GitHubPerTokenRateLimitHandler>();

#pragma warning disable SKEXP0010
            var groqApiKey = Configuration["GROQ_API_KEY"];
            if (string.IsNullOrEmpty(groqApiKey))
            {
                // This will help us confirm if the environment variable is actually visible to the app
                Console.WriteLine("[Warning]: GROQ_API_KEY is missing from configuration.");
            }

            services.AddKernel()
                .AddOpenAIChatCompletion(
                    modelId: "llama-3.3-70b-versatile",
                    apiKey: groqApiKey,
                    endpoint: new Uri("https://api.groq.com/openai/v1")
                );
#pragma warning restore SKEXP0010
            
            services.AddDbContext<AppDbContext>(options =>
            {
                var connectionString = Configuration.GetConnectionString("DefaultConnection");

                options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString));
            });
            services.AddControllersWithViews();
            services.AddDistributedMemoryCache(); // REQUIRED for Sessions
            services.AddSession(options =>
            {
                // expires after 7 days of user never logs in
                options.IdleTimeout = TimeSpan.FromDays(7);
                options.Cookie.HttpOnly = true;
                options.Cookie.IsEssential = true;
            });
            services.AddHttpContextAccessor();
        }

        // This method gets called by the runtime. Use this method to configure the HTTP request pipeline.
        public void Configure(IApplicationBuilder app, IWebHostEnvironment env, ILoggerFactory loggerFactory)
        {
            using (var scope = app.ApplicationServices.GetRequiredService<IServiceScopeFactory>().CreateScope())
            {
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                db.Database.Migrate();
            }

            app.UseDefaultFiles();
            app.UseStaticFiles();
            
            app.UseRouting();   // Moved up
            app.UseSession();
            
            app.UseEndpoints(endpoints =>
            {
                endpoints.MapControllers();
                // This ensures that any request that doesn't match an API route 
                // is sent to index.html so React can handle the routing.
                endpoints.MapFallbackToFile("index.html");
            });
        }
    }
}
