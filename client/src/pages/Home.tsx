import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Github, MessageSquare, Zap, Code2, Users, BarChart3 } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [repoInput, setRepoInput] = useState("");
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyzeRepo = async () => {
    if (!repoInput.trim()) return;
    setLoading(true);
    setLocation(`/analysis?type=repo&url=${encodeURIComponent(repoInput)}`);
  };

  const handleAnalyzeUser = async () => {
    if (!userInput.trim()) return;
    setLoading(true);
    setLocation(`/analysis?type=user&username=${encodeURIComponent(userInput)}`);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Github className="w-10 h-10 text-blue-400" />
              <h1 className="text-5xl font-bold text-white">Chat with GitHub</h1>
            </div>
            <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
              Analyze GitHub repositories and developer profiles with AI-powered insights. Understand code architecture,
              technologies, and best practices instantly.
            </p>
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Sign in with Manus
              </Button>
            </a>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-16">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <Code2 className="w-8 h-8 text-blue-400 mb-2" />
                <CardTitle className="text-white">Repository Analysis</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Analyze any GitHub repository to understand its architecture, technologies, and code structure.
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <Users className="w-8 h-8 text-green-400 mb-2" />
                <CardTitle className="text-white">Developer Profiles</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Explore developer expertise by analyzing their GitHub profile and project portfolio.
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <MessageSquare className="w-8 h-8 text-purple-400 mb-2" />
                <CardTitle className="text-white">AI-Powered Chat</CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300">
                Ask follow-up questions and get detailed explanations about any codebase or developer.
              </CardContent>
            </Card>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Zap className="w-6 h-6 text-yellow-400" />
                What You Can Do
              </h3>
              <ul className="space-y-3 text-slate-300">
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Analyze repository structure and file organization</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Identify technologies and frameworks used</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Understand code architecture and design patterns</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Get security and code quality assessments</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Explore developer expertise and skills</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-400">✓</span>
                  <span>Chat with AI about any aspect of the code</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-green-400" />
                Perfect For
              </h3>
              <ul className="space-y-3 text-slate-300">
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Learning from open-source projects</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Code reviews and technical evaluation</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Understanding unfamiliar codebases</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Developer skill assessment</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Technology stack research</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-400">•</span>
                  <span>Getting improvement suggestions</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center">
            <p className="text-slate-300 mb-6">Ready to explore? Sign in to get started.</p>
            <a href={getLoginUrl()}>
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Sign in with Manus
              </Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12">
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-slate-900 mb-2 flex items-center gap-3">
            <Github className="w-10 h-10 text-blue-600" />
            Chat with GitHub
          </h1>
          <p className="text-lg text-slate-600">Welcome, {user?.name}! Analyze repositories and developer profiles.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Start Analysis</CardTitle>
                <CardDescription>Enter a GitHub repository URL or username to begin</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="repo" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="repo">Repository</TabsTrigger>
                    <TabsTrigger value="user">Developer</TabsTrigger>
                  </TabsList>

                  <TabsContent value="repo" className="space-y-4 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Repository URL or Path</label>
                      <Input
                        placeholder="e.g., https://github.com/owner/repo or owner/repo"
                        value={repoInput}
                        onChange={(e) => setRepoInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleAnalyzeRepo()}
                      />
                      <p className="text-sm text-slate-500 mt-2">
                        Enter a full GitHub URL or the owner/repo format
                      </p>
                    </div>
                    <Button
                      onClick={handleAnalyzeRepo}
                      disabled={!repoInput.trim() || loading}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                      {loading ? "Analyzing..." : "Analyze Repository"}
                    </Button>
                  </TabsContent>

                  <TabsContent value="user" className="space-y-4 mt-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">GitHub Username</label>
                      <Input
                        placeholder="e.g., torvalds"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleAnalyzeUser()}
                      />
                      <p className="text-sm text-slate-500 mt-2">Enter any GitHub username to explore their profile</p>
                    </div>
                    <Button
                      onClick={handleAnalyzeUser}
                      disabled={!userInput.trim() || loading}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {loading ? "Analyzing..." : "Analyze Developer"}
                    </Button>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-slate-600">
                <div>
                  <p className="font-medium text-slate-900 mb-1">Repository Analysis</p>
                  <p>Get insights into code structure, technologies, and architecture patterns.</p>
                </div>
                <div>
                  <p className="font-medium text-slate-900 mb-1">Developer Profiles</p>
                  <p>Understand a developer's expertise by analyzing their project portfolio.</p>
                </div>
                <div>
                  <p className="font-medium text-slate-900 mb-1">Follow-up Questions</p>
                  <p>Ask detailed questions about any aspect of the analysis in the chat.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg text-blue-900">💡 Pro Tip</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-blue-800">
                Start with a popular open-source repository to see how the analysis works, then explore projects you're
                interested in.
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
