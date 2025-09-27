# GitHub Issue Commenter

A GitHub App that automatically responds to issue events with customizable comments.

## Setup

1. Install dependencies:
   ```bash
   bun install
   ```

2. Create a GitHub App:
   - Go to GitHub Settings > Developer settings > GitHub Apps
   - Create a new GitHub App with webhook permissions for issues
   - Download the private key and save as `issue.pem`

3. Configure environment:
   ```bash
   cp .env.example .env
   # Edit .env with your GitHub App credentials
   ```

4. Run the server:
   ```bash
   bun run index.ts
   ```

## Features

- ✅ Webhook endpoint for GitHub issue events
- ✅ Secure webhook signature verification  
- ✅ JWT-based GitHub App authentication
- ✅ Automatic welcome comments on new issues
- ✅ TypeScript support with strict typing
- ✅ Health check endpoint

## Endpoints

- `POST /webhook` - GitHub webhook receiver
- `GET /health` - Health check

## Customization

Edit the comment templates in the `handleIssue*` functions to customize responses for different issue events.
