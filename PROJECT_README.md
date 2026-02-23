# Chat with GitHub - AI-Powered Repository & Developer Analysis Platform

A full-stack web application that analyzes GitHub repositories and developer profiles using AI-powered insights powered by Gemini API, with persistent chat history and comprehensive code analysis.

## Features

### Core Functionality

**Repository Analysis**
- Analyze any public GitHub repository by URL or owner/repo format
- Automatic detection of programming languages, frameworks, and tools
- File structure and codebase overview
- README content analysis
- Technology stack identification

**Developer Profile Analysis**
- Explore any GitHub developer's profile
- Analyze their project portfolio
- Technology expertise detection
- Project statistics and contributions overview
- Career trajectory insights

**AI-Powered Chat Interface**
- Multi-turn conversation support
- Context-aware responses about repositories and developers
- Markdown rendering for formatted responses
- Persistent chat history per session
- Follow-up questions and detailed explanations

**Advanced Analysis**
- Architecture pattern detection
- Security vulnerability identification
- Code quality assessment (0-100 score)
- Improvement suggestions
- Best practices recommendations

### Technical Features

- **Database Persistence**: Supabase for storing chat sessions, messages, and analysis results
- **API Integration**: GitHub API for repository and user data, Gemini API for AI analysis
- **Real-time Chat**: Streaming responses with markdown support
- **Session Management**: Maintain multiple analysis sessions with full history
- **Query Tracking**: Analytics on most-analyzed repositories and popular technology queries
- **Error Handling**: Comprehensive error handling with user-friendly messages
- **Responsive Design**: Mobile-friendly interface with adaptive layouts

## Technology Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Styling
- **shadcn/ui** - Component library
- **tRPC** - Type-safe API calls
- **Streamdown** - Markdown rendering
- **Wouter** - Lightweight routing

### Backend
- **Express 4** - Web server
- **tRPC 11** - Type-safe RPC framework
- **Node.js** - Runtime environment
- **TypeScript** - Type safety

### Database & APIs
- **Supabase** - PostgreSQL database with real-time capabilities
- **Drizzle ORM** - Type-safe database queries
- **GitHub API** - Repository and user data
- **Gemini API** - AI-powered analysis and chat

### Development Tools
- **Vite** - Build tool and dev server
- **Vitest** - Unit testing framework
- **Drizzle Kit** - Database migrations
- **pnpm** - Package manager

## Project Structure

```
chat-with-github/
├── client/                          # Frontend React application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Home.tsx            # Landing page with input form
│   │   │   ├── Analysis.tsx        # Chat interface and analysis display
│   │   │   └── NotFound.tsx        # 404 page
│   │   ├── components/             # Reusable UI components
│   │   ├── contexts/               # React contexts
│   │   ├── hooks/                  # Custom React hooks
│   │   ├── lib/trpc.ts            # tRPC client configuration
│   │   ├── App.tsx                 # Main app component with routing
│   │   ├── main.tsx                # Entry point
│   │   └── index.css               # Global styles
│   └── public/                      # Static assets
├── server/                          # Backend Node.js/Express application
│   ├── services/
│   │   ├── github.ts               # GitHub API integration
│   │   ├── github.test.ts          # GitHub service tests
│   │   ├── gemini.ts               # Gemini API integration
│   │   └── gemini.test.ts          # Gemini service tests
│   ├── routers/
│   │   ├── routers.ts              # Main tRPC router
│   │   ├── routers.analysis.ts     # Repository/user analysis procedures
│   │   ├── routers.analysis.test.ts # Analysis router tests
│   │   └── routers.chat.ts         # Chat message procedures
│   ├── db.ts                        # Database connection
│   ├── db.queries.ts               # Database query helpers
│   ├── secrets.test.ts             # API credential validation
│   └── _core/                       # Framework-level code
├── drizzle/                         # Database schema and migrations
│   ├── schema.ts                    # Table definitions
│   └── migrations/                  # SQL migration files
├── shared/                          # Shared types and constants
├── storage/                         # S3 storage helpers
├── todo.md                          # Project task tracking
└── package.json                     # Dependencies and scripts
```

## Database Schema

### Tables

**users** - Core authentication table
- id, openId, name, email, loginMethod, role, createdAt, updatedAt, lastSignedIn

**chat_sessions** - Analysis sessions
- id, userId, sessionType (repository|user), targetRepo, targetUser, title, summary, createdAt, updatedAt

**messages** - Chat messages
- id, sessionId, role (user|assistant), content, metadata, createdAt

**analyzed_repos** - Repository cache
- id, repoOwner, repoName, fullName, description, url, stars, forks, language, lastAnalyzedAt, createdAt, updatedAt

**repo_metadata** - Extracted analysis data
- id, repoId, technologies, dependencies, fileCount, totalLines, mainLanguages, hasTests, hasDocumentation, architecturePatterns, securityConcerns, codeQualityScore, improvementSuggestions, createdAt, updatedAt

**user_queries** - Query tracking for analytics
- id, userId, queryType (repository|user), queryValue, repoId, resultCount, createdAt

## API Endpoints

### Analysis Procedures

**analysis.analyzeRepository**
- Input: `{ repoUrl: string }`
- Returns: Session ID, repository details, technologies, frameworks, tools
- Creates initial chat session with AI analysis

**analysis.analyzeUser**
- Input: `{ username: string }`
- Returns: Session ID, user profile, repositories, expertise
- Creates initial chat session with AI analysis

### Chat Procedures

**chat.getSessions**
- Returns: Array of all user's chat sessions
- Ordered by most recent first

**chat.getSession**
- Input: `{ sessionId: number }`
- Returns: Session details with all messages
- Validates user ownership

**chat.getMessages**
- Input: `{ sessionId: number }`
- Returns: Array of messages in session
- Validates user ownership

**chat.sendMessage**
- Input: `{ sessionId: number, message: string }`
- Returns: AI-generated response
- Stores both user and assistant messages
- Validates user ownership

## Getting Started

### Prerequisites
- Node.js 22+
- pnpm 10+
- GitHub Personal Access Token (with public_repo scope)
- Gemini API Key
- Supabase project with database

### Installation

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Set up environment variables**
   - GITHUB_API_TOKEN - GitHub Personal Access Token
   - GEMINI_API_KEY - Google Gemini API key
   - SUPABASE_URL - Supabase project URL
   - SUPABASE_ANON_KEY - Supabase anonymous key
   - DATABASE_URL - Database connection string
   - JWT_SECRET - Session cookie signing secret
   - VITE_APP_ID - Manus OAuth application ID
   - OAUTH_SERVER_URL - Manus OAuth server URL
   - VITE_OAUTH_PORTAL_URL - Manus login portal URL

3. **Create database schema**
   ```bash
   pnpm drizzle-kit generate
   pnpm drizzle-kit migrate
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Build for production**
   ```bash
   pnpm build
   ```

6. **Start production server**
   ```bash
   pnpm start
   ```

## Development

### Running Tests
```bash
pnpm test
```

### Type Checking
```bash
pnpm check
```

### Code Formatting
```bash
pnpm format
```

### Database Migrations
```bash
pnpm drizzle-kit generate  # Generate migration SQL
pnpm drizzle-kit migrate   # Apply migrations
```

## API Usage Examples

### Analyze a Repository
```typescript
const result = await trpc.analysis.analyzeRepository.mutate({
  repoUrl: "https://github.com/facebook/react"
});
// Returns: { sessionId, repoName, description, stars, technologies, frameworks, tools }
```

### Analyze a Developer
```typescript
const result = await trpc.analysis.analyzeUser.mutate({
  username: "torvalds"
});
// Returns: { sessionId, username, name, bio, repos, followers, repositories }
```

### Send a Chat Message
```typescript
const response = await trpc.chat.sendMessage.mutate({
  sessionId: 1,
  message: "What are the main dependencies in this project?"
});
// Returns: { success: true, response: "AI-generated answer..." }
```

### Get Chat History
```typescript
const session = await trpc.chat.getSession.query({
  sessionId: 1
});
// Returns: { session, messages: [...] }
```

## Key Features Implementation

### GitHub API Integration
- URL parsing for repository identification
- Repository metadata fetching (stars, forks, language)
- File tree structure retrieval
- Technology detection from package.json, requirements.txt, etc.
- User profile and repository listing

### Gemini AI Integration
- Repository analysis with architecture insights
- Developer profile analysis
- Enhanced code analysis with security assessment
- Multi-turn conversation support
- Structured JSON responses for analysis data

### Database Persistence
- Chat session management
- Message history storage
- Repository caching to reduce API calls
- User query tracking for analytics
- Metadata extraction and storage

### Error Handling
- GitHub API rate limiting
- Invalid repository/user handling
- Database connection errors
- API credential validation
- User-friendly error messages

## Limitations & Considerations

1. **GitHub API Rate Limiting**: Unauthenticated requests limited to 60/hour, authenticated to 5000/hour
2. **Repository Size**: Large repositories may take longer to analyze
3. **File Content Limits**: Only first 2000 characters of README used for analysis
4. **Technology Detection**: Based on common file patterns and package managers
5. **Gemini API Costs**: Each analysis and chat message incurs API costs

## Future Enhancements

- Email notifications for repository owners
- Advanced search and filtering
- Repository comparison feature
- Contribution analysis
- Code snippet extraction and explanation
- Integration with other AI models
- Batch analysis capabilities
- Export analysis reports
- Team collaboration features
- Custom analysis templates

## Security Considerations

- GitHub tokens stored securely in environment variables
- Gemini API keys never exposed to frontend
- User authentication required for all operations
- Session validation on every request
- Database queries use parameterized statements
- CORS protection enabled
- HTTPS enforced in production

## Performance Optimization

- Repository metadata caching in database
- Lazy loading of file contents
- Pagination for large repository listings
- Optimized database queries with indexes
- Frontend code splitting with Vite
- Streamdown for efficient markdown rendering

## Contributing

This is a demonstration project. For improvements or bug reports, please follow the standard development workflow:

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit for review

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For issues or questions:
1. Check the project README and documentation
2. Review error messages and logs
3. Verify API credentials are correctly set
4. Check GitHub API rate limits
5. Ensure database connection is working

## Deployment

The application is ready for deployment to Manus hosting or other platforms:

1. Create a checkpoint via the Management UI
2. Click the Publish button
3. Configure custom domain if desired
4. Monitor application logs and analytics

For external hosting (Railway, Render, Vercel), ensure all environment variables are properly configured and database migrations are applied.
