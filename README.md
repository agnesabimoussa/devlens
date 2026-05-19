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

## Future Improvements
- Server-side rendering (SSR)
- Incremental repository fetching
- Date-range filtering for large accounts
- LLM API rate limiting (30 req/min)