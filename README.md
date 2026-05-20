# DevLens
DevLens transforms your GitHub pull request history into a personal growth dashboard. It uses AI to classify review comments into actionable categories (Naming, Logic, Tests, Style, Performance, Security, Documentation), helping developers identify and fix recurring patterns in their code.

### [View Live Demo](https://devlens-production-cf3a.up.railway.app/)


![DevLens slogan](project/ClientApp/src/assets/devlens_slogan.svg)

## Tech Stack
- **Backend:** ASP.NET Core 8.0
- **Frontend:** React, Tailwind CSS, Tremor
- **Database:** MySQL
- **Deployment:** Railway

## Project Structure
- `project/` — Core application directory
    - `Controllers/` — API endpoints for Auth and Data Sync
    - `Data/` — Entity Framework context and Migrations
    - `Services/` — GitHub API handlers and business logic
    - `ClientApp/` — React frontend source code
- `devlens.sln` — Solution file

## Class Diagram
![Class Diagram](assets/devlens_class_diagram.png)

## API Endpoints
All endpoints are prefixed with `/api/sync`.

### Authentication
- `GET /check-session` — Validates the current browser session.
- `POST /login` — Authenticates with a GitHub Personal Access Token.
- `POST /logout` — Ends session and wipes user data from the database.
- `POST /update-token` — Updates the stored GitHub token and triggers a re-sync.

### Dashboard & Data
- `POST /dashboard-data` — Returns aggregated AI classification stats and tips.
- `POST /comments-data` — Fetves classified review comments for the dashboard.
- `POST /get-repositories` — Lists all detected repositories from GitHub.
- `POST /update-repositories` — Manages which repositories are active for analysis.
- `POST /account-settings` — Retrieves user metadata and sync history.
- `POST /get-scopes` — Returns the current token's permissions.

## Optimization
- **Date Filtering:** To prevent API rate limit exhaustion and ensure faster response times, DevLens only synchronizes repositories created within the **last 12 months**.

## Future Improvements
- Server-side rendering (SSR)
- Fully incremental repository fetching (syncing only new updates)
- User-customizable date ranges for historical analysis
- LLM API rate limiting (30 req/min)

## References
- NuGet: https://medium.com/@ravipatel.it/a-comprehensive-guide-to-net-core-nuget-package-manager-9f845876a9c7
- EF Core: https://medium.com/@ravipatel.it/a-beginners-guide-to-entity-framework-core-ef-core-5cde48fc7f7a
- JIT Compiler: https://www.geeksforgeeks.org/python/what-is-just-in-time-jit-compiler-in-dot-net/
- ASP.NET Core Fundamentals: https://learn.microsoft.com/en-us/aspnet/core/fundamentals/?view=aspnetcore-10.0&tabs=windows
- API Rate Limiting in ASP.NET Core: https://medium.com/@edoprayogo/%EF%B8%8F-apply-rate-limiting-in-asp-net-core-net-8-with-microsoft-aspnetcore-ratelimiting-45fa31c750ed