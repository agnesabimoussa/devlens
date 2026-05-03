# Use the official .NET 8.0 SDK image as the build environment
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build-env

WORKDIR /app

# Install Node.js (strictly needed for the frontend build)
RUN apt-get update && apt-get install -y \
    curl \
    && curl -sL https://deb.nodesource.com/setup_18.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

# Copy everything and restore
COPY *.csproj ./
RUN dotnet restore

COPY . ./

# This command now triggers the npm build and moves files to wwwroot via the .csproj target
RUN dotnet publish -c Release -o out

# Build the runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build-env /app/out/ ./

# Verify wwwroot exists (for debugging in logs)
RUN ls -la /app/wwwroot

# Expose the port (Railway uses PORT environment variable)
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "project.dll"]



