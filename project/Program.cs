using System;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.SemanticKernel;
using project.Services.GitHub;

var builder = WebApplication.CreateBuilder(args);

// Load .env variables
DotNetEnv.Env.Load();

// 1. Configure Services (Dependency Injection)
builder.Services.AddControllersWithViews();

// GitHub API outbound client + per-token throttling
// A single instance is created once and shared throughout the application's lifetime.
builder.Services.AddSingleton<IGitHubRateLimiterStore, GitHubRateLimiterStore>();
builder.Services.AddTransient<GitHubPerTokenRateLimitHandler>();
builder.Services.AddHttpClient("GitHubApi", client =>
{
    client.BaseAddress = new Uri("https://api.github.com/");
    client.DefaultRequestHeaders.Accept.Clear();
    client.DefaultRequestHeaders.Accept.Add(new System.Net.Http.Headers.MediaTypeWithQualityHeaderValue("application/vnd.github+json"));
    client.DefaultRequestHeaders.Add("X-GitHub-Api-Version", "2022-11-28");
    client.DefaultRequestHeaders.UserAgent.ParseAdd("DevLens");
}).AddHttpMessageHandler<GitHubPerTokenRateLimitHandler>();

#pragma warning disable SKEXP0010
var groqApiKey = builder.Configuration["GROQ_API_KEY"];
if (string.IsNullOrEmpty(groqApiKey))
{
    Console.WriteLine("GROQ_API_KEY is missing from configuration.");
}

builder.Services.AddKernel()
    .AddOpenAIChatCompletion(
        modelId: "llama-3.3-70b-versatile",
        apiKey: groqApiKey,
        endpoint: new Uri("https://api.groq.com/openai/v1")
    );
#pragma warning restore SKEXP0010

builder.Services.AddDbContext<project.Data.AppDbContext>(options =>
{
    var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    options.UseMySql(connectionString, ServerVersion.AutoDetect(connectionString));
});

builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
    options.IdleTimeout = TimeSpan.FromDays(7);
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
});
builder.Services.AddHttpContextAccessor();

var app = builder.Build();

// 2. Configure Middleware
// Database Migration
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<project.Data.AppDbContext>();
    db.Database.Migrate();
}

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseRouting();
app.UseSession();

app.MapControllers();
// Fallback for React routing
app.MapFallbackToFile("index.html");

var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
app.Run($"http://0.0.0.0:{port}");
