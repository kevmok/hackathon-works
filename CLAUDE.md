# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Run the application**: `bun run index.ts`
- **Install dependencies**: `bun install`
- **Development**: Start server on port 3000 (default)

## Architecture

This is a GitHub App issue commenter built with TypeScript and Bun runtime. The application:

- Receives GitHub webhook events for issue activities (opened, closed, reopened)
- Uses JWT-based GitHub App authentication with RS256 algorithm
- Automatically comments on new issues with welcome messages
- Validates webhook signatures for security
- Provides REST API endpoints for webhooks and health checks

## Key Components

- **Webhook Server**: Bun HTTP server handling GitHub webhook requests
- **Authentication**: JWT generation and installation access token management  
- **Issue Handlers**: Event-specific logic for different issue actions
- **GitHub API Integration**: Commenting functionality using GitHub REST API

## Key Files

- `index.ts`: Main server application with webhook handlers
- `issue.pem`: GitHub App private key for JWT signing (not tracked in git)
- `.env.example`: Environment configuration template
- `package.json`: Bun runtime with jsonwebtoken dependency

## Configuration

Environment variables (see `.env.example`):
- `GITHUB_APP_ID`: Your GitHub App's ID
- `PRIVATE_KEY_PATH`: Path to private key file (default: `./issue.pem`)
- `WEBHOOK_SECRET`: Secret for webhook signature validation
- `PORT`: Server port (default: 3000)

## Endpoints

- `POST /webhook`: GitHub webhook receiver
- `GET /health`: Health check endpoint