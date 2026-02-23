CREATE TYPE "public"."message_role" AS ENUM('user', 'assistant');--> statement-breakpoint
CREATE TYPE "public"."queryType" AS ENUM('repository', 'user');--> statement-breakpoint
CREATE TYPE "public"."role" AS ENUM('user', 'admin');--> statement-breakpoint
CREATE TYPE "public"."sessionType" AS ENUM('repository', 'user');--> statement-breakpoint
CREATE TABLE "analyzed_repos" (
	"id" serial PRIMARY KEY NOT NULL,
	"repoOwner" varchar(255) NOT NULL,
	"repoName" varchar(255) NOT NULL,
	"fullName" varchar(255) NOT NULL,
	"description" text,
	"url" varchar(500) NOT NULL,
	"stars" integer DEFAULT 0,
	"forks" integer DEFAULT 0,
	"language" varchar(100),
	"lastAnalyzedAt" timestamp DEFAULT now(),
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "analyzed_repos_fullName_unique" UNIQUE("fullName")
);
--> statement-breakpoint
CREATE TABLE "chat_sessions" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"sessionType" "sessionType" NOT NULL,
	"targetRepo" varchar(255),
	"targetUser" varchar(255),
	"title" text,
	"summary" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"sessionId" integer NOT NULL,
	"role" "message_role" NOT NULL,
	"content" text NOT NULL,
	"metadata" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "repo_metadata" (
	"id" serial PRIMARY KEY NOT NULL,
	"repoId" integer NOT NULL,
	"technologies" text,
	"dependencies" text,
	"fileCount" integer DEFAULT 0,
	"totalLines" integer DEFAULT 0,
	"mainLanguages" text,
	"hasTests" integer DEFAULT 0,
	"hasDocumentation" integer DEFAULT 0,
	"architecturePatterns" text,
	"securityConcerns" text,
	"codeQualityScore" integer,
	"improvementSuggestions" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_queries" (
	"id" serial PRIMARY KEY NOT NULL,
	"userId" integer NOT NULL,
	"queryType" "queryType" NOT NULL,
	"queryValue" varchar(500) NOT NULL,
	"repoId" integer,
	"resultCount" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"openId" varchar(64) NOT NULL,
	"name" text,
	"email" varchar(320),
	"loginMethod" varchar(64),
	"role" "role" DEFAULT 'user' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"lastSignedIn" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_openId_unique" UNIQUE("openId")
);
--> statement-breakpoint
ALTER TABLE "chat_sessions" ADD CONSTRAINT "chat_sessions_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sessionId_chat_sessions_id_fk" FOREIGN KEY ("sessionId") REFERENCES "public"."chat_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "repo_metadata" ADD CONSTRAINT "repo_metadata_repoId_analyzed_repos_id_fk" FOREIGN KEY ("repoId") REFERENCES "public"."analyzed_repos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_queries" ADD CONSTRAINT "user_queries_userId_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_queries" ADD CONSTRAINT "user_queries_repoId_analyzed_repos_id_fk" FOREIGN KEY ("repoId") REFERENCES "public"."analyzed_repos"("id") ON DELETE no action ON UPDATE no action;