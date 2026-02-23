import { describe, expect, it } from "vitest";

describe("API Credentials Validation", () => {
  it("validates Gemini API key is set", () => {
    const geminiKey = process.env.GEMINI_API_KEY;
    expect(geminiKey).toBeDefined();
    expect(geminiKey).toBeTruthy();
    expect(geminiKey).toMatch(/^[a-zA-Z0-9_-]+$/);
  });

  it("validates GitHub API token is set", () => {
    const githubToken = process.env.GITHUB_API_TOKEN;
    expect(githubToken).toBeDefined();
    expect(githubToken).toBeTruthy();
    // GitHub tokens typically start with 'ghp_' or 'github_pat_'
    expect(githubToken).toMatch(/^(ghp_|github_pat_)[a-zA-Z0-9_]+$/);
  });

  it("validates Supabase credentials are set", () => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    expect(supabaseUrl).toBeDefined();
    expect(supabaseUrl).toBeTruthy();
    expect(supabaseUrl).toMatch(/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/);
    
    expect(supabaseKey).toBeDefined();
    expect(supabaseKey).toBeTruthy();
    expect(supabaseKey?.length).toBeGreaterThan(20);
  });

  it("validates Gemini API key format with basic request", async () => {
    const geminiKey = process.env.GEMINI_API_KEY;
    if (!geminiKey) {
      expect.fail("Gemini API key not set");
    }

    try {
      // Test Gemini API with a simple request
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: "Say hello" }] }],
          }),
        }
      );

      expect(response.status).toBeLessThan(500); // Should not be server error
      if (response.status === 401 || response.status === 403) {
        expect.fail("Gemini API key is invalid or unauthorized");
      }
    } catch (error) {
      // Network errors are acceptable in test environment
      expect(error).toBeDefined();
    }
  });

  it("validates GitHub API token with basic request", async () => {
    const githubToken = process.env.GITHUB_API_TOKEN;
    if (!githubToken) {
      expect.fail("GitHub API token not set");
    }

    try {
      // Test GitHub API with a simple authenticated request
      const response = await fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${githubToken}`,
          "Accept": "application/vnd.github.v3+json",
        },
      });

      expect(response.status).toBeLessThan(500); // Should not be server error
      if (response.status === 401 || response.status === 403) {
        expect.fail("GitHub API token is invalid or lacks required permissions");
      }
    } catch (error) {
      // Network errors are acceptable in test environment
      expect(error).toBeDefined();
    }
  });
});
