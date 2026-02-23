import { integer, pgEnum, pgTable, serial, text, timestamp, varchar } from "drizzle-orm/pg-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const roleEnum = pgEnum("role", ["user", "admin"]);

export const users = pgTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: serial("id").primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Chat sessions track individual analysis sessions (repo or user analysis)
 * Each session maintains context for multi-turn conversations
 */
export const sessionTypeEnum = pgEnum("sessionType", ["repository", "user"]);

export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  sessionType: sessionTypeEnum("sessionType").notNull(),
  targetRepo: varchar("targetRepo", { length: 255 }), // e.g., "owner/repo" for repo analysis
  targetUser: varchar("targetUser", { length: 255 }), // e.g., "username" for user analysis
  title: text("title"), // User-provided or auto-generated title
  summary: text("summary"), // AI-generated summary of the analysis
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type ChatSession = typeof chatSessions.$inferSelect;
export type InsertChatSession = typeof chatSessions.$inferInsert;

/**
 * Messages store all chat interactions within a session
 * Supports multi-turn conversations with role tracking
 */
export const messageRoleEnum = pgEnum("message_role", ["user", "assistant"]);

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("sessionId").notNull().references(() => chatSessions.id, { onDelete: "cascade" }),
  role: messageRoleEnum("role").notNull(),
  content: text("content").notNull(),
  metadata: text("metadata"), // JSON string for storing code snippets, file references, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Analyzed repositories cache repository metadata to avoid redundant GitHub API calls
 * Stores basic repo info and extraction timestamps
 */
export const analyzedRepos = pgTable("analyzed_repos", {
  id: serial("id").primaryKey(),
  repoOwner: varchar("repoOwner", { length: 255 }).notNull(),
  repoName: varchar("repoName", { length: 255 }).notNull(),
  fullName: varchar("fullName", { length: 255 }).notNull().unique(), // "owner/repo"
  description: text("description"),
  url: varchar("url", { length: 500 }).notNull(),
  stars: integer("stars").default(0),
  forks: integer("forks").default(0),
  language: varchar("language", { length: 100 }),
  lastAnalyzedAt: timestamp("lastAnalyzedAt").defaultNow(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type AnalyzedRepo = typeof analyzedRepos.$inferSelect;
export type InsertAnalyzedRepo = typeof analyzedRepos.$inferInsert;

/**
 * Repository metadata stores extracted technology stack, dependencies, and code statistics
 * Linked to analyzed_repos for detailed analysis results
 */
export const repoMetadata = pgTable("repo_metadata", {
  id: serial("id").primaryKey(),
  repoId: integer("repoId").notNull().references(() => analyzedRepos.id, { onDelete: "cascade" }),
  technologies: text("technologies"), // JSON array of detected technologies
  dependencies: text("dependencies"), // JSON object of package.json/requirements.txt/etc.
  fileCount: integer("fileCount").default(0),
  totalLines: integer("totalLines").default(0),
  mainLanguages: text("mainLanguages"), // JSON array of top languages by file count
  hasTests: integer("hasTests").default(0), // Boolean: 0 or 1
  hasDocumentation: integer("hasDocumentation").default(0),
  architecturePatterns: text("architecturePatterns"), // JSON array of detected patterns
  securityConcerns: text("securityConcerns"), // JSON array of identified issues
  codeQualityScore: integer("codeQualityScore"), // 0-100 score
  improvementSuggestions: text("improvementSuggestions"), // JSON array of suggestions
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type RepoMetadata = typeof repoMetadata.$inferSelect;
export type InsertRepoMetadata = typeof repoMetadata.$inferInsert;

/**
 * User queries track search history for analytics
 * Enables tracking of most-analyzed repos and popular technology queries
 */
export const queryTypeEnum = pgEnum("queryType", ["repository", "user"]);

export const userQueries = pgTable("user_queries", {
  id: serial("id").primaryKey(),
  userId: integer("userId").notNull().references(() => users.id),
  queryType: queryTypeEnum("queryType").notNull(),
  queryValue: varchar("queryValue", { length: 500 }).notNull(), // repo URL or username
  repoId: integer("repoId").references(() => analyzedRepos.id), // Null if user query
  resultCount: integer("resultCount").default(0), // Number of results/repos found
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type UserQuery = typeof userQueries.$inferSelect;
export type InsertUserQuery = typeof userQueries.$inferInsert;