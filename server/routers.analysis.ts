import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import {
  createChatSession,
  getSessionMessages,
  addMessage,
  getOrCreateAnalyzedRepo,
  getRepoMetadata,
  createRepoMetadata,
  trackUserQuery,
} from "./db.queries";
import {
  parseGitHubRepoUrl,
  fetchRepositoryMetadata,
  fetchRepositoryTree,
  fetchFileContent,
  fetchUserProfile,
  fetchUserRepositories,
  detectTechnologies,
} from "./services/github";
import {
  analyzeRepository,
  analyzeUserProfile,
  performEnhancedAnalysis,
  generateChatResponse,
} from "./services/gemini";

export const analysisRouter = router({
  /**
   * Analyze a GitHub repository
   */
  analyzeRepository: protectedProcedure
    .input(z.object({ repoUrl: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Parse the repository URL
        const parsed = parseGitHubRepoUrl(input.repoUrl);
        if (!parsed) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Invalid GitHub repository URL or format",
          });
        }

        const { owner, repo } = parsed;

        // Fetch repository metadata from GitHub
        const repoMetadata = await fetchRepositoryMetadata(owner, repo);
        if (!repoMetadata) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Repository not found on GitHub",
          });
        }

        // Get or create analyzed repo record
        const analyzedRepo = await getOrCreateAnalyzedRepo({
          repoOwner: owner,
          repoName: repo,
          fullName: `${owner}/${repo}`,
          description: repoMetadata.description,
          url: repoMetadata.url,
          stars: repoMetadata.stars,
          forks: repoMetadata.forks,
          language: repoMetadata.language,
        });

        if (!analyzedRepo) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create repository record",
          });
        }

        // Detect technologies
        const { languages, frameworks, tools } = await detectTechnologies(owner, repo);

        // Fetch repository tree structure (limit to first 50 items)
        const tree = await fetchRepositoryTree(owner, repo);
        const fileStructure = tree
          .slice(0, 50)
          .map((item) => `${item.type === "dir" ? "📁" : "📄"} ${item.path}`)
          .join("\n");

        // Try to fetch README
        let readmeContent = "";
        const readmeFile = await fetchFileContent(owner, repo, "README.md");
        if (readmeFile) {
          readmeContent = readmeFile.substring(0, 2000); // Limit to 2000 chars
        }

        // Create chat session
        const session = await createChatSession({
          userId: ctx.user.id,
          sessionType: "repository",
          targetRepo: `${owner}/${repo}`,
          title: `${owner}/${repo}`,
        });

        if (!session || !session.id) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create chat session",
          });
        }

        const sessionId = session.id;

        // Generate AI analysis
        const analysis = await analyzeRepository(
          {
            repoName: `${owner}/${repo}`,
            repoDescription: repoMetadata.description,
            technologies: languages,
            frameworks: frameworks,
            tools: tools,
            fileStructure: fileStructure,
            readmeContent: readmeContent,
          },
          undefined
        );

        // Store analysis as first message
        await addMessage({
          sessionId: sessionId,
          role: "assistant",
          content: analysis,
        });

        // Store repo metadata
        await createRepoMetadata({
          repoId: analyzedRepo.id,
          technologies: JSON.stringify(languages),
          mainLanguages: JSON.stringify([repoMetadata.language]),
          hasTests: tree.some((item) => item.path.includes("test")) ? 1 : 0,
          hasDocumentation: readmeFile ? 1 : 0,
        });

        // Track user query
        await trackUserQuery({
          userId: ctx.user.id,
          queryType: "repository",
          queryValue: input.repoUrl,
          repoId: analyzedRepo.id,
          resultCount: 1,
        });

        return {
          sessionId: sessionId,
          repoName: `${owner}/${repo}`,
          description: repoMetadata.description,
          stars: repoMetadata.stars,
          forks: repoMetadata.forks,
          language: repoMetadata.language,
          technologies: languages,
          frameworks: frameworks,
          tools: tools,
        };
      } catch (error) {
        console.error("Error analyzing repository:", error);
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to analyze repository",
        });
      }
    }),

  /**
   * Analyze a GitHub user profile
   */
  analyzeUser: protectedProcedure
    .input(z.object({ username: z.string() }))
    .mutation(async ({ input, ctx }) => {
      try {
        // Fetch user profile
        const userProfile = await fetchUserProfile(input.username);
        if (!userProfile) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "GitHub user not found",
          });
        }

        // Fetch user repositories
        const repositories = await fetchUserRepositories(input.username);

        // Create chat session
        const session = await createChatSession({
          userId: ctx.user.id,
          sessionType: "user",
          targetUser: input.username,
          title: `@${input.username}`,
        });

        if (!session || !session.id) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Failed to create chat session",
          });
        }

        const sessionId = session.id;

        // Generate AI analysis
        const analysis = await analyzeUserProfile(
          {
            username: userProfile.login,
            name: userProfile.name,
            bio: userProfile.bio,
            repositories: repositories.slice(0, 20).map((r) => ({
              name: r.name,
              description: r.description,
              stars: r.stars,
              language: r.language,
            })),
            totalRepos: userProfile.public_repos,
            followers: userProfile.followers,
          },
          undefined
        );

        // Store analysis as first message
        await addMessage({
          sessionId: sessionId,
          role: "assistant",
          content: analysis,
        });

        // Track user query
        await trackUserQuery({
          userId: ctx.user.id,
          queryType: "user",
          queryValue: input.username,
          resultCount: repositories.length,
        });

        return {
          sessionId: sessionId,
          username: userProfile.login,
          name: userProfile.name,
          bio: userProfile.bio,
          avatar: userProfile.avatar_url,
          repos: userProfile.public_repos,
          followers: userProfile.followers,
          following: userProfile.following,
          repositories: repositories.slice(0, 10),
        };
      } catch (error) {
        console.error("Error analyzing user:", error);
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to analyze user profile",
        });
      }
    }),
});
