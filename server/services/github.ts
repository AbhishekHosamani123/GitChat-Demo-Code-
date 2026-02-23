import { ENV } from "../_core/env";

const GITHUB_API_BASE = "https://api.github.com";

interface GitHubRepo {
  owner: string;
  name: string;
  description: string;
  url: string;
  stars: number;
  forks: number;
  language: string;
  topics: string[];
}

interface GitHubUser {
  login: string;
  name: string;
  bio: string;
  avatar_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

interface RepositoryContent {
  name: string;
  path: string;
  type: "file" | "dir";
  size?: number;
  content?: string; // Base64 encoded for files
}

/**
 * Parse GitHub URL to extract owner and repo name
 * Supports formats: https://github.com/owner/repo, owner/repo, etc.
 */
export function parseGitHubRepoUrl(input: string): { owner: string; repo: string } | null {
  try {
    // Remove trailing slashes and .git
    let cleaned = input.trim().replace(/\/$/, "").replace(/\.git$/, "");

    // Extract from full URL
    if (cleaned.includes("github.com")) {
      const match = cleaned.match(/github\.com\/([^/]+)\/([^/]+)/);
      if (match) {
        return { owner: match[1], repo: match[2] };
      }
    }

    // Handle owner/repo format
    const parts = cleaned.split("/");
    if (parts.length === 2) {
      return { owner: parts[0], repo: parts[1] };
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Fetch repository metadata from GitHub
 */
export async function fetchRepositoryMetadata(owner: string, repo: string): Promise<GitHubRepo | null> {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`, {
      headers: {
        Authorization: `Bearer ${ENV.githubApiToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      console.error(`GitHub API error: ${response.status} ${response.statusText}`);
      return null;
    }

    const data = await response.json() as Record<string, unknown>;

    return {
      owner: owner,
      name: repo,
      description: (data.description as string) || "",
      url: (data.html_url as string) || `https://github.com/${owner}/${repo}`,
      stars: (data.stargazers_count as number) || 0,
      forks: (data.forks_count as number) || 0,
      language: (data.language as string) || "Unknown",
      topics: (data.topics as string[]) || [],
    };
  } catch (error) {
    console.error("Failed to fetch repository metadata:", error);
    return null;
  }
}

/**
 * Fetch repository file tree structure
 */
export async function fetchRepositoryTree(
  owner: string,
  repo: string,
  path: string = "",
  recursive: boolean = false
): Promise<RepositoryContent[]> {
  try {
    const ref = "HEAD";
    const url = `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${ENV.githubApiToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return [];
      }
      console.error(`GitHub API error: ${response.status}`);
      return [];
    }

    const data = await response.json() as Record<string, unknown>[] | Record<string, unknown>;

    if (!Array.isArray(data)) {
      return [];
    }

    const contents: RepositoryContent[] = data.map((item: Record<string, unknown>) => ({
      name: (item.name as string) || "",
      path: (item.path as string) || "",
      type: (item.type as "file" | "dir") || "file",
      size: (item.size as number) || 0,
    }));

    return contents;
  } catch (error) {
    console.error("Failed to fetch repository tree:", error);
    return [];
  }
}

/**
 * Fetch file content from repository
 */
export async function fetchFileContent(owner: string, repo: string, filePath: string): Promise<string | null> {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${filePath}`, {
      headers: {
        Authorization: `Bearer ${ENV.githubApiToken}`,
        Accept: "application/vnd.github.v3.raw",
      },
    });

    if (!response.ok) {
      return null;
    }

    return await response.text();
  } catch (error) {
    console.error("Failed to fetch file content:", error);
    return null;
  }
}

/**
 * Fetch user profile information
 */
export async function fetchUserProfile(username: string): Promise<GitHubUser | null> {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/users/${username}`, {
      headers: {
        Authorization: `Bearer ${ENV.githubApiToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      console.error(`GitHub API error: ${response.status}`);
      return null;
    }

    const data = await response.json() as Record<string, unknown>;

    return {
      login: (data.login as string) || username,
      name: (data.name as string) || "",
      bio: (data.bio as string) || "",
      avatar_url: (data.avatar_url as string) || "",
      public_repos: (data.public_repos as number) || 0,
      followers: (data.followers as number) || 0,
      following: (data.following as number) || 0,
    };
  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    return null;
  }
}

/**
 * Fetch all repositories for a user
 */
export async function fetchUserRepositories(username: string, page: number = 1): Promise<GitHubRepo[]> {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/users/${username}/repos?page=${page}&per_page=100&sort=updated`, {
      headers: {
        Authorization: `Bearer ${ENV.githubApiToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      console.error(`GitHub API error: ${response.status}`);
      return [];
    }

    const data = await response.json() as Record<string, unknown>[];

    return data.map((repo: Record<string, unknown>) => ({
      owner: username,
      name: (repo.name as string) || "",
      description: (repo.description as string) || "",
      url: (repo.html_url as string) || "",
      stars: (repo.stargazers_count as number) || 0,
      forks: (repo.forks_count as number) || 0,
      language: (repo.language as string) || "Unknown",
      topics: (repo.topics as string[]) || [],
    }));
  } catch (error) {
    console.error("Failed to fetch user repositories:", error);
    return [];
  }
}

/**
 * Detect programming languages and technologies from repository files
 */
export async function detectTechnologies(owner: string, repo: string): Promise<{
  languages: string[];
  frameworks: string[];
  tools: string[];
}> {
  const languages = new Set<string>();
  const frameworks = new Set<string>();
  const tools = new Set<string>();

  try {
    // Fetch package.json if it exists
    const packageJson = await fetchFileContent(owner, repo, "package.json");
    if (packageJson) {
      try {
        const pkg = JSON.parse(packageJson) as Record<string, unknown>;
        languages.add("JavaScript");
        languages.add("TypeScript");

        const deps = { ...((pkg.dependencies as Record<string, unknown>) || {}), ...((pkg.devDependencies as Record<string, unknown>) || {}) };
        const depNames = Object.keys(deps);

        // Detect frameworks and tools
        if (depNames.some((d) => d.includes("react"))) frameworks.add("React");
        if (depNames.some((d) => d.includes("vue"))) frameworks.add("Vue");
        if (depNames.some((d) => d.includes("angular"))) frameworks.add("Angular");
        if (depNames.some((d) => d.includes("express"))) frameworks.add("Express");
        if (depNames.some((d) => d.includes("fastify"))) frameworks.add("Fastify");
        if (depNames.some((d) => d.includes("next"))) frameworks.add("Next.js");
        if (depNames.some((d) => d.includes("nuxt"))) frameworks.add("Nuxt");
        if (depNames.some((d) => d.includes("nest"))) frameworks.add("NestJS");
        if (depNames.some((d) => d.includes("postgres"))) tools.add("PostgreSQL");
        if (depNames.some((d) => d.includes("mongodb"))) tools.add("MongoDB");
        if (depNames.some((d) => d.includes("redis"))) tools.add("Redis");
        if (depNames.some((d) => d.includes("docker"))) tools.add("Docker");
        if (depNames.some((d) => d.includes("jest"))) tools.add("Jest");
        if (depNames.some((d) => d.includes("vitest"))) tools.add("Vitest");
      } catch {
        // Invalid JSON, skip
      }
    }

    // Fetch requirements.txt if it exists
    const requirementsTxt = await fetchFileContent(owner, repo, "requirements.txt");
    if (requirementsTxt) {
      languages.add("Python");
      const deps = requirementsTxt.split("\n");
      if (deps.some((d) => d.includes("django"))) frameworks.add("Django");
      if (deps.some((d) => d.includes("flask"))) frameworks.add("Flask");
      if (deps.some((d) => d.includes("fastapi"))) frameworks.add("FastAPI");
      if (deps.some((d) => d.includes("numpy"))) tools.add("NumPy");
      if (deps.some((d) => d.includes("pandas"))) tools.add("Pandas");
      if (deps.some((d) => d.includes("tensorflow"))) tools.add("TensorFlow");
      if (deps.some((d) => d.includes("pytorch"))) tools.add("PyTorch");
    }

    // Fetch go.mod if it exists
    const goMod = await fetchFileContent(owner, repo, "go.mod");
    if (goMod) {
      languages.add("Go");
    }

    // Fetch Cargo.toml if it exists
    const cargoToml = await fetchFileContent(owner, repo, "Cargo.toml");
    if (cargoToml) {
      languages.add("Rust");
    }

    // Fetch pom.xml if it exists
    const pomXml = await fetchFileContent(owner, repo, "pom.xml");
    if (pomXml) {
      languages.add("Java");
      if (pomXml.includes("spring")) frameworks.add("Spring");
    }

    // Fetch Gemfile if it exists
    const gemfile = await fetchFileContent(owner, repo, "Gemfile");
    if (gemfile) {
      languages.add("Ruby");
      if (gemfile.includes("rails")) frameworks.add("Rails");
    }
  } catch (error) {
    console.error("Error detecting technologies:", error);
  }

  return {
    languages: Array.from(languages),
    frameworks: Array.from(frameworks),
    tools: Array.from(tools),
  };
}
