# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Spread** is a full-stack social media platform with:
- **Backend**: Node.js/TypeScript, Express 5, Apollo Server 5 (GraphQL), Prisma ORM, PostgreSQL, Redis, AWS S3
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS 4, TanStack Query, GraphQL Code Generator
- **Package Manager**: pnpm 10.25.0
- **Auth**: Google OAuth 2.0 + JWT tokens

## Commands

### Root (Monorepo)
```bash
# Install all dependencies
pnpm install

# Start all services (PostgreSQL + Redis)
docker-compose up -d
```

### Backend (`server/`)
```bash
cd server

# Development with auto-reload
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run database migrations
pnpm migrate

# Generate Prisma Client
pnpm generate
```

### Frontend (`web/`)
```bash
cd web

# Development (runs codegen + next dev concurrently)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linter
pnpm lint

# Generate GraphQL types (watch mode)
pnpm codegen
```

## Architecture

### High-Level Structure
```
spread/
├── server/                 # Backend GraphQL API
│   ├── src/
│   │   ├── app/           # GraphQL modules (post, user)
│   │   │   ├── index.ts   # Module exports
│   │   │   ├── types.ts   # GraphQL type definitions
│   │   │   ├── queries.ts # Query definitions
│   │   │   ├── mutations.ts # Mutation definitions
│   │   │   └── resolvers.ts # Resolver implementations
│   │   ├── config/env.ts  # Environment configuration
│   │   ├── generated/prisma/ # Prisma Client (auto-generated)
│   │   ├── lib/           # Database & Redis connections
│   │   ├── services/      # Business logic (JWT, User, Post)
│   │   ├── prisma/        # Database schema & migrations
│   │   └── index.ts       # Entry point
│   └── package.json
│
├── web/                    # Frontend Next.js App
│   ├── src/
│   │   ├── app/           # Next.js App Router pages
│   │   ├── components/    # React components
│   │   ├── clients/api.ts # GraphQL client setup
│   │   ├── context/       # React Context (Theme)
│   │   ├── gql/           # Auto-generated GraphQL types
│   │   ├── graphql/       # GraphQL queries & mutations
│   │   ├── hooks/         # Custom React hooks (TanStack Query)
│   │   └── providers.tsx  # Global providers
│   └── package.json
│
└── docker-compose.yml      # PostgreSQL + Redis
```

### Key Architectural Patterns

**Backend:**
- **Module Pattern**: Each GraphQL domain (User, Post) is self-contained with types, queries, mutations, resolvers
- **Service Layer**: Business logic in `services/` (UserService, PostService, JWTService)
- **Singleton Pattern**: Prisma client and Redis client are singletons in `lib/`
- **Context Pattern**: GraphQL context provides authenticated user per request
- **Field Resolvers**: Complex fields (posts, followers, recommendedUsers) use dedicated resolvers

**Frontend:**
- **App Router**: Next.js 16 with React Server Components by default
- **Client Components**: Marked with `"use client"` for interactivity
- **React Query**: Server state management with caching, optimistic updates, invalidation
- **GraphQL Code Gen**: Auto-generates TypeScript types from schema + operations
- **Context API**: Theme management (light/dark mode with persistence)

## Database Schema (Prisma)

```prisma
model User {
  id        String    @id @default(cuid())
  firstName String
  lastName  String?
  email     String    @unique
  avatar    String?
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  posts     Post[]
  comments  Comment[]
  followers Follow[]  @relation("follower")
  following Follow[]  @relation("following")
}

model Post {
  id        String    @id @default(cuid())
  content   String
  imageURL  String?
  authorId  String
  author    User      @relation(fields: [authorId], references: [id])
  createdAt DateTime  @default(now())
  updatedAt DateTime  @updatedAt
  comments  Comment[]
}

model Comment {
  id        String   @id @default(cuid())
  text      String
  postId    String
  post      Post     @relation(fields: [postId], references: [id])
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Follow {
  follower    User   @relation("follower", fields: [followerId], references: [id])
  followerId  String
  following   User   @relation("following", fields: [followingId], references: [id])
  followingId String
  @@id([followerId, followingId])
}
```

## GraphQL Schema Overview

### User Module
```graphql
type User {
  id: ID!
  firstName: String!
  lastName: String
  email: String!
  avatar: String
  createdAt: String
  followers: [User]
  following: [User]
  posts: [Post]
  recommendedUsers: [User]
}

# Queries
verifyGoogleToken(token: String!): String
getCurrentUser: User
getUserById(id: ID!): User

# Mutations
followUser(to: ID!): Boolean!
unfollowUser(to: ID!): Boolean!
```

### Post Module
```graphql
type Post {
  id: ID!
  content: String!
  imageURL: String
  createdAt: String
  author: User
}

input CreatePostData {
  content: String!
  imageURL: String
}

# Queries
getAllPosts: [Post]
getSignedURLForPostImage(imageName: String!, imageType: String!): String

# Mutations
createPost(payload: CreatePostData!): Post
```

## Authentication Flow

1. User clicks "Sign in with Google" (frontend @react-oauth/google)
2. Google OAuth popup → returns Google ID token
3. Frontend sends token to backend: `verifyGoogleToken(token)`
4. Backend validates with Google, finds/creates user, generates JWT
5. JWT returned to frontend → stored in localStorage (`spread_token`)
6. All GraphQL requests include `Authorization: Bearer <jwt>`
7. Backend context decodes JWT → attaches user to GraphQL context

## Environment Variables

### Backend (`server/.env`)
```env
PORT=9000
NODE_ENV=development
DATABASE_URL="postgresql://abhi:postgres@localhost:5432/spread?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key"
AWS_S3_ACCESS_KEY_ID="..."
AWS_S3_SECRET_ACCESS_KEY="..."
AWS_S3_REGION="us-east-1"
AWS_S3_BUCKET_NAME="..."
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
```

### Frontend (`web/.env.local`)
```env
NEXT_PUBLIC_API_URL="http://localhost:9000/graphql"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="..."
```

## Development Workflow

1. **Start infrastructure**: `docker-compose up -d` (PostgreSQL on 5432, Redis on 6379)
2. **Backend**: `cd server && pnpm migrate && pnpm generate && pnpm dev` (runs on :9000)
3. **Frontend**: `cd web && pnpm dev` (runs on :3000, includes codegen watch)
4. **Access**: http://localhost:3000 (app), http://localhost:9000/graphql (GraphQL Playground)

## Important Files to Know

| File | Purpose |
|------|---------|
| `server/src/app/index.ts` | Apollo Server setup, CORS, auth context |
| `server/src/config/env.ts` | Frozen environment config object |
| `server/src/services/jwt.ts` | JWT generation/verification |
| `server/src/services/user.ts` | Google OAuth verification, follow logic |
| `server/src/services/post.ts` | Post creation logic |
| `server/src/lib/db.ts` | Prisma client with PostgreSQL adapter |
| `server/src/lib/redis.ts` | Redis client for caching |
| `web/src/clients/api.ts` | GraphQL client with auth headers |
| `web/src/providers.tsx` | QueryClient + Theme providers |
| `web/src/hooks/user.ts` | useCurrentUser, useUserById, useLogout |
| `web/src/hooks/post.ts` | useGetAllPosts, useCreatePost |
| `web/src/context/ThemeContext.tsx` | Dark/light theme management |
| `web/codegen.ts` | GraphQL Code Generator config |

## Caching Strategy

- **Redis** caches recommended users per user: `recommendedUsers:${userId}`
- Cache invalidated on follow/unfollow: `redis.del(\`recommendedUsers:${userId}\`)`
- Posts caching available but commented out in code

## File Upload (S3)

1. Frontend requests signed URL: `getSignedURLForPostImage(imageName, imageType)`
2. Backend generates pre-signed PUT URL (expires 1hr), validates image type
3. Frontend uploads directly to S3 via PUT
4. Frontend extracts public URL, creates post with `imageURL`

## Common Issues

| Issue | Solution |
|-------|----------|
| Port in use | `netstat -ano \| findstr :9000` then `taskkill /PID <PID> /F` |
| DB connection | Check PostgreSQL running, verify DATABASE_URL |
| Redis connection | `redis-cli ping` should return PONG |
| Prisma out of sync | `pnpm generate` in server/ |
| GraphQL types stale | `pnpm codegen` in web/ |
| Auth not working | Check localStorage has `spread_token`, backend running |

## Key Documentation

- **Root README.md** - Full setup guide, commands, API examples
- **server/BACKEND_ARCHITECTURE.md** - Detailed backend docs (architecture, schema, auth, caching, S3)
- **web/README.md** - Comprehensive frontend docs (components, hooks, routing, styling)