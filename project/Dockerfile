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

# Build the application
# We run npm build here specifically to ensure build/ folder exists before publish
RUN npm install
RUN npm run build

# Publish the application
RUN dotnet publish -c Release -o out

# Build the runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build-env /app/out/ ./

# Check inside out/ to see if wwwroot was created
RUN ls -la /app/out
RUN ls -la /app/wwwroot || echo "wwwroot still missing at root"

# Expose the port (Railway uses PORT environment variable)
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "project.dll"]



