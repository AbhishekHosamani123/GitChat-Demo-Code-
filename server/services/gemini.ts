import { invokeLLM } from "../_core/llm";

interface AnalysisPromptContext {
  repoName: string;
  repoDescription: string;
  technologies: string[];
  frameworks: string[];
  tools: string[];
  fileStructure: string;
  readmeContent?: string;
}

interface UserAnalysisContext {
  username: string;
  name: string;
  bio: string;
  repositories: Array<{
    name: string;
    description: string;
    stars: number;
    language: string;
  }>;
  totalRepos: number;
  followers: number;
}

/**
 * Generate repository analysis using Gemini API
 */
export async function analyzeRepository(context: AnalysisPromptContext, userQuestion?: string): Promise<string> {
  const systemPrompt = `You are an expert software engineer and code analyst. Your role is to analyze GitHub repositories and provide comprehensive insights about:
1. The purpose and functionality of the project
2. Technologies and frameworks used
3. Code architecture and patterns
4. Best practices and potential improvements
5. Security considerations
6. Code quality assessment

Provide clear, educational explanations suitable for developers learning from the codebase.`;

  const userPrompt = userQuestion
    ? `Repository: ${context.repoName}
Description: ${context.repoDescription}
Technologies: ${context.technologies.join(", ")}
Frameworks: ${context.frameworks.join(", ")}
Tools: ${context.tools.join(", ")}

File Structure:
${context.fileStructure}

${context.readmeContent ? `README:\n${context.readmeContent}` : ""}

User Question: ${userQuestion}`
    : `Analyze this GitHub repository and provide a comprehensive overview:

Repository: ${context.repoName}
Description: ${context.repoDescription}
Technologies: ${context.technologies.join(", ")}
Frameworks: ${context.frameworks.join(", ")}
Tools: ${context.tools.join(", ")}

File Structure:
${context.fileStructure}

${context.readmeContent ? `README:\n${context.readmeContent}` : ""}

Please provide:
1. A brief overview of what this project does
2. Key technologies and why they're used
3. Main architectural patterns
4. Notable features or components
5. Potential areas for improvement
6. Security considerations (if any)
7. How to get started with this project`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (typeof content === "string") {
      return content;
    }

    return "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Error analyzing repository:", error);
    throw new Error("Failed to analyze repository with AI");
  }
}

/**
 * Generate user profile analysis using Gemini API
 */
export async function analyzeUserProfile(context: UserAnalysisContext, userQuestion?: string): Promise<string> {
  const systemPrompt = `You are an expert developer and tech recruiter. Your role is to analyze GitHub developer profiles and provide insights about:
1. The developer's expertise and specialization
2. Technologies and languages they're proficient in
3. Types of projects they work on
4. Their contribution patterns and activity
5. Potential career trajectory based on their projects
6. Recommended learning paths based on their interests

Provide professional, insightful analysis suitable for understanding a developer's skills and interests.`;

  const reposList = context.repositories
    .map((r) => `- ${r.name}: ${r.description} (${r.stars} stars, ${r.language})`)
    .join("\n");

  const userPrompt = userQuestion
    ? `GitHub User: ${context.username}
Name: ${context.name}
Bio: ${context.bio}
Public Repositories: ${context.totalRepos}
Followers: ${context.followers}

Recent Repositories:
${reposList}

User Question: ${userQuestion}`
    : `Analyze this GitHub developer profile and provide comprehensive insights:

GitHub User: ${context.username}
Name: ${context.name}
Bio: ${context.bio}
Public Repositories: ${context.totalRepos}
Followers: ${context.followers}

Recent Repositories:
${reposList}

Please provide:
1. Overview of the developer's expertise and specialization
2. Primary programming languages and technologies
3. Types of projects they typically work on
4. Notable projects or contributions
5. Identified patterns in their development interests
6. Estimated skill level and areas of strength
7. Potential career interests based on their project portfolio
8. Recommendations for what they might explore next`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (typeof content === "string") {
      return content;
    }

    return "Unable to generate analysis at this time.";
  } catch (error) {
    console.error("Error analyzing user profile:", error);
    throw new Error("Failed to analyze user profile with AI");
  }
}

/**
 * Generate enhanced code analysis with architecture patterns and security assessment
 */
export async function performEnhancedAnalysis(
  repoName: string,
  codeSnippets: string[],
  technologies: string[]
): Promise<{
  architecturePatterns: string[];
  securityConcerns: string[];
  codeQualityScore: number;
  improvementSuggestions: string[];
}> {
  const systemPrompt = `You are an expert software architect and security analyst. Analyze the provided code and return a JSON response with:
1. architecturePatterns: array of identified design patterns
2. securityConcerns: array of potential security issues
3. codeQualityScore: number from 0-100
4. improvementSuggestions: array of actionable improvements

Return ONLY valid JSON, no additional text.`;

  const userPrompt = `Repository: ${repoName}
Technologies: ${technologies.join(", ")}

Code Samples:
${codeSnippets.map((snippet, i) => `File ${i + 1}:\n${snippet}`).join("\n\n---\n\n")}

Analyze this code and provide architectural patterns, security concerns, code quality score, and improvement suggestions in JSON format.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "code_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              architecturePatterns: {
                type: "array",
                items: { type: "string" },
                description: "Identified design patterns in the code",
              },
              securityConcerns: {
                type: "array",
                items: { type: "string" },
                description: "Potential security issues",
              },
              codeQualityScore: {
                type: "integer",
                minimum: 0,
                maximum: 100,
                description: "Code quality score from 0-100",
              },
              improvementSuggestions: {
                type: "array",
                items: { type: "string" },
                description: "Actionable improvement recommendations",
              },
            },
            required: ["architecturePatterns", "securityConcerns", "codeQualityScore", "improvementSuggestions"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices?.[0]?.message?.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content) as {
        architecturePatterns: string[];
        securityConcerns: string[];
        codeQualityScore: number;
        improvementSuggestions: string[];
      };
      return parsed;
    }

    return {
      architecturePatterns: [],
      securityConcerns: [],
      codeQualityScore: 0,
      improvementSuggestions: [],
    };
  } catch (error) {
    console.error("Error performing enhanced analysis:", error);
    return {
      architecturePatterns: [],
      securityConcerns: [],
      codeQualityScore: 0,
      improvementSuggestions: [],
    };
  }
}

/**
 * Generate chat response for follow-up questions
 */
export async function generateChatResponse(
  conversationHistory: Array<{ role: "user" | "assistant"; content: string }>,
  context: { type: "repository" | "user"; name: string }
): Promise<string> {
  const systemPrompt =
    context.type === "repository"
      ? `You are an expert software engineer helping users understand a GitHub repository. 
Answer questions about the codebase, technologies, architecture, and how to use the project.
Be concise but thorough in your explanations.`
      : `You are an expert developer and tech analyst helping users understand a GitHub developer's profile and expertise.
Answer questions about their skills, projects, and career trajectory.
Be professional and insightful in your analysis.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: systemPrompt },
        ...conversationHistory,
      ],
    });

    const content = response.choices?.[0]?.message?.content;
    if (typeof content === "string") {
      return content;
    }

    return "I couldn't generate a response. Please try again.";
  } catch (error) {
    console.error("Error generating chat response:", error);
    throw new Error("Failed to generate response");
  }
}
