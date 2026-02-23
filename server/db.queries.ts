import { eq, desc, and } from "drizzle-orm";
import { getDb } from "./db";
import {
  chatSessions,
  messages,
  analyzedRepos,
  repoMetadata,
  userQueries,
  InsertChatSession,
  InsertMessage,
  InsertAnalyzedRepo,
  InsertRepoMetadata,
  InsertUserQuery,
} from "../drizzle/schema";

/**
 * Chat Session Queries
 */

export async function createChatSession(session: InsertChatSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(chatSessions).values(session);
  
  // Fetch the created session to get its ID
  const created = await db
    .select()
    .from(chatSessions)
    .orderBy(desc(chatSessions.id))
    .limit(1);
  
  return created[0] || null;
}

export async function getChatSession(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(chatSessions).where(eq(chatSessions.id, sessionId)).limit(1);
  return result[0] || null;
}

export async function getUserChatSessions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(chatSessions)
    .where(eq(chatSessions.userId, userId))
    .orderBy(desc(chatSessions.updatedAt));
}

export async function updateChatSession(sessionId: number, updates: Partial<InsertChatSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(chatSessions).set(updates).where(eq(chatSessions.id, sessionId));
}

/**
 * Message Queries
 */

export async function addMessage(message: InsertMessage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(messages).values(message);
  return result;
}

export async function getSessionMessages(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(messages)
    .where(eq(messages.sessionId, sessionId))
    .orderBy(messages.createdAt);
}

export async function deleteSessionMessages(sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.delete(messages).where(eq(messages.sessionId, sessionId));
}

/**
 * Repository Analysis Queries
 */

export async function getOrCreateAnalyzedRepo(repo: InsertAnalyzedRepo) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Check if repo already exists
  const existing = await db
    .select()
    .from(analyzedRepos)
    .where(eq(analyzedRepos.fullName, repo.fullName!))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  // Create new repo record
  await db.insert(analyzedRepos).values(repo);
  
  const inserted = await db
    .select()
    .from(analyzedRepos)
    .where(eq(analyzedRepos.fullName, repo.fullName!))
    .limit(1);

  return inserted[0] || null;
}

export async function getAnalyzedRepo(fullName: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(analyzedRepos)
    .where(eq(analyzedRepos.fullName, fullName))
    .limit(1);

  return result[0] || null;
}

export async function updateAnalyzedRepo(repoId: number, updates: Partial<InsertAnalyzedRepo>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(analyzedRepos).set(updates).where(eq(analyzedRepos.id, repoId));
}

/**
 * Repository Metadata Queries
 */

export async function createRepoMetadata(metadata: InsertRepoMetadata) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(repoMetadata).values(metadata);
  return result;
}

export async function getRepoMetadata(repoId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.select().from(repoMetadata).where(eq(repoMetadata.repoId, repoId)).limit(1);
  return result[0] || null;
}

export async function updateRepoMetadata(repoId: number, updates: Partial<InsertRepoMetadata>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.update(repoMetadata).set(updates).where(eq(repoMetadata.repoId, repoId));
}

/**
 * User Query Tracking
 */

export async function trackUserQuery(query: InsertUserQuery) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.insert(userQueries).values(query);
}

export async function getUserQueryHistory(userId: number, limit: number = 50) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(userQueries)
    .where(eq(userQueries.userId, userId))
    .orderBy(desc(userQueries.createdAt))
    .limit(limit);
}

export async function getMostAnalyzedRepos(limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // This would require a more complex query with GROUP BY and COUNT
  // For now, return the most recently analyzed repos
  return await db
    .select()
    .from(analyzedRepos)
    .orderBy(desc(analyzedRepos.lastAnalyzedAt))
    .limit(limit);
}

export async function getPopularTechnologies(limit: number = 10) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // This would require parsing JSON and aggregating technologies
  // For now, return recent metadata records
  return await db.select().from(repoMetadata).orderBy(desc(repoMetadata.updatedAt)).limit(limit);
}
