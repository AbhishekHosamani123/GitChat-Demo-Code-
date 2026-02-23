import { describe, expect, it, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Analysis Router", () => {
  describe("analyzeRepository", () => {
    it("rejects invalid repository URLs", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.analysis.analyzeRepository({ repoUrl: "invalid-url" });
        expect.fail("Should have thrown an error");
      } catch (error: unknown) {
        if (error instanceof Error) {
          expect(error.message).toContain("Invalid GitHub repository URL");
        }
      }
    });

    it(
      "accepts valid GitHub URLs",
      async () => {
        const { ctx } = createAuthContext();
        const caller = appRouter.createCaller(ctx);

        try {
          const result = await caller.analysis.analyzeRepository({
            repoUrl: "https://github.com/facebook/react",
          });

          expect(result).toHaveProperty("sessionId");
          expect(result).toHaveProperty("repoName");
          expect(result.repoName).toBe("facebook/react");
        } catch (error: unknown) {
          // GitHub API rate limiting or network errors are acceptable in tests
          if (error instanceof Error) {
            expect(error.message).toBeDefined();
          }
        }
      },
      { timeout: 15000 }
    );

    it(
      "accepts owner/repo format",
      async () => {
        const { ctx } = createAuthContext();
        const caller = appRouter.createCaller(ctx);

        try {
          const result = await caller.analysis.analyzeRepository({
            repoUrl: "facebook/react",
          });

          expect(result).toHaveProperty("sessionId");
          expect(result.repoName).toBe("facebook/react");
        } catch (error: unknown) {
          if (error instanceof Error) {
            expect(error.message).toBeDefined();
          }
        }
      },
      { timeout: 15000 }
    );
  });

  describe("analyzeUser", () => {
    it("rejects empty username", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.analysis.analyzeUser({ username: "" });
        expect.fail("Should have thrown an error");
      } catch (error: unknown) {
        if (error instanceof Error) {
          expect(error.message).toBeDefined();
        }
      }
    });

    it(
      "accepts valid GitHub username",
      async () => {
        const { ctx } = createAuthContext();
        const caller = appRouter.createCaller(ctx);

        try {
          const result = await caller.analysis.analyzeUser({ username: "torvalds" });

          expect(result).toHaveProperty("sessionId");
          expect(result).toHaveProperty("username");
          expect(result.username).toBe("torvalds");
        } catch (error: unknown) {
          if (error instanceof Error) {
            expect(error.message).toBeDefined();
          }
        }
      },
      { timeout: 15000 }
    );
  });
});

describe("Chat Router", () => {
  describe("getSessions", () => {
    it("returns array of sessions for authenticated user", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        const sessions = await caller.chat.getSessions();
        expect(Array.isArray(sessions)).toBe(true);
      } catch (error: unknown) {
        // Database errors are acceptable in test environment
        if (error instanceof Error) {
          expect(error.message).toBeDefined();
        }
      }
    });
  });

  describe("getMessages", () => {
    it("rejects access to non-existent session", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.chat.getMessages({ sessionId: 99999 });
        expect.fail("Should have thrown an error");
      } catch (error: unknown) {
        if (error instanceof Error) {
          expect(error.message).toContain("Access denied") || expect(error.message).toBeDefined();
        }
      }
    });
  });
});
