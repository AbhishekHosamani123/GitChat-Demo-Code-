import { describe, expect, it } from "vitest";
import {
  parseGitHubRepoUrl,
  detectTechnologies,
} from "./github";

describe("GitHub Service", () => {
  describe("parseGitHubRepoUrl", () => {
    it("parses full GitHub URL", () => {
      const result = parseGitHubRepoUrl("https://github.com/facebook/react");
      expect(result).toEqual({ owner: "facebook", repo: "react" });
    });

    it("parses GitHub URL with trailing slash", () => {
      const result = parseGitHubRepoUrl("https://github.com/facebook/react/");
      expect(result).toEqual({ owner: "facebook", repo: "react" });
    });

    it("parses GitHub URL with .git suffix", () => {
      const result = parseGitHubRepoUrl("https://github.com/facebook/react.git");
      expect(result).toEqual({ owner: "facebook", repo: "react" });
    });

    it("parses owner/repo format", () => {
      const result = parseGitHubRepoUrl("facebook/react");
      expect(result).toEqual({ owner: "facebook", repo: "react" });
    });

    it("returns null for invalid URL", () => {
      const result = parseGitHubRepoUrl("invalid-url");
      expect(result).toBeNull();
    });

    it("returns null for empty string", () => {
      const result = parseGitHubRepoUrl("");
      expect(result).toBeNull();
    });

    it("handles URLs with extra whitespace", () => {
      const result = parseGitHubRepoUrl("  https://github.com/facebook/react  ");
      expect(result).toEqual({ owner: "facebook", repo: "react" });
    });
  });

  describe("detectTechnologies", () => {
    it("returns empty arrays for non-existent repository", async () => {
      const result = await detectTechnologies("nonexistent-owner", "nonexistent-repo");
      expect(result).toEqual({
        languages: [],
        frameworks: [],
        tools: [],
      });
    });

    it("returns arrays with correct structure", async () => {
      const result = await detectTechnologies("facebook", "react");
      expect(result).toHaveProperty("languages");
      expect(result).toHaveProperty("frameworks");
      expect(result).toHaveProperty("tools");
      expect(Array.isArray(result.languages)).toBe(true);
      expect(Array.isArray(result.frameworks)).toBe(true);
      expect(Array.isArray(result.tools)).toBe(true);
    });
  });
});
