import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Loader2, Send, Github, Star, GitFork, Code2, AlertCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function Analysis() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(true);
  const [analysisType, setAnalysisType] = useState<"repo" | "user" | null>(null);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // tRPC mutations and queries
  const analyzeRepoMutation = trpc.analysis.analyzeRepository.useMutation();
  const analyzeUserMutation = trpc.analysis.analyzeUser.useMutation();
  const getSessionQuery = trpc.chat.getSession.useQuery(
    { sessionId: sessionId! },
    { enabled: sessionId !== null }
  );
  const sendMessageMutation = trpc.chat.sendMessage.useMutation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const type = params.get("type");
    const url = params.get("url");
    const username = params.get("username");

    if (type === "repo" && url) {
      setAnalysisType("repo");
      analyzeRepoMutation.mutate(
        { repoUrl: url },
        {
          onSuccess: (data) => {
            setSessionId(data.sessionId);
            setMessages([
              {
                id: "1",
                role: "assistant",
                content: `I've analyzed the **${data.repoName}** repository.

**Repository Details:**
- **Description**: ${data.description}
- **Stars**: ${data.stars.toLocaleString()}
- **Forks**: ${data.forks.toLocaleString()}
- **Primary Language**: ${data.language}

**Technologies Detected:**
- **Languages**: ${data.technologies.join(", ") || "Not detected"}
- **Frameworks**: ${data.frameworks.join(", ") || "None"}
- **Tools**: ${data.tools.join(", ") || "None"}

Feel free to ask me any questions about this repository's architecture, code structure, or technologies used!`,
                timestamp: new Date(),
              },
            ]);
            setAnalyzing(false);
          },
          onError: (err) => {
            setError(err.message || "Failed to analyze repository");
            setAnalyzing(false);
            toast.error("Failed to analyze repository");
          },
        }
      );
    } else if (type === "user" && username) {
      setAnalysisType("user");
      analyzeUserMutation.mutate(
        { username },
        {
          onSuccess: (data) => {
            setSessionId(data.sessionId);
            setMessages([
              {
                id: "1",
                role: "assistant",
                content: `I've analyzed the profile for **@${data.username}**.

**Profile Overview:**
- **Name**: ${data.name || "Not provided"}
- **Bio**: ${data.bio || "Not provided"}
- **Public Repositories**: ${data.repos}
- **Followers**: ${data.followers.toLocaleString()}
- **Following**: ${data.following}

**Recent Projects:**
${data.repositories.slice(0, 5).map((r) => `- **${r.name}**: ${r.description || "No description"}`).join("\n")}

Feel free to ask me more questions about this developer's work, expertise, and project portfolio!`,
                timestamp: new Date(),
              },
            ]);
            setAnalyzing(false);
          },
          onError: (err) => {
            setError(err.message || "Failed to analyze user profile");
            setAnalyzing(false);
            toast.error("Failed to analyze user profile");
          },
        }
      );
    }
  }, [isAuthenticated, setLocation, analyzeRepoMutation, analyzeUserMutation]);

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || !sessionId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    sendMessageMutation.mutate(
      { sessionId, message: input },
      {
        onSuccess: (data) => {
          const assistantMessage: Message = {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.response,
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          setLoading(false);
        },
        onError: (err) => {
          setLoading(false);
          toast.error(err.message || "Failed to send message");
        },
      }
    );
  };

  if (!isAuthenticated) {
    return null;
  }

  const sessionData = getSessionQuery.data;
  const repoInfo = sessionData?.session.targetRepo;
  const userInfo = sessionData?.session.targetUser;

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">
            {analysisType === "repo" && repoInfo}
            {analysisType === "user" && userInfo}
            {!repoInfo && !userInfo && "Loading..."}
          </h1>
        </div>

        {error && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="pt-6 flex gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Error</p>
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Main Chat Area */}
          <div className="lg:col-span-3">
            <Card className="flex flex-col h-[600px]">
              <CardHeader>
                <CardTitle>Analysis Chat</CardTitle>
                <CardDescription>
                  Ask questions about the {analysisType === "repo" ? "repository" : "developer"}
                </CardDescription>
              </CardHeader>
              <Separator />

              {/* Messages Area */}
              <div className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-4">
                  {analyzing && (
                    <div className="flex items-center justify-center h-32">
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                        <p className="text-slate-600">
                          Analyzing {analysisType === "repo" ? "repository" : "profile"}...
                        </p>
                      </div>
                    </div>
                  )}

                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${msg.role === "user"
                            ? "bg-blue-600 text-white rounded-br-none"
                            : "bg-slate-200 text-slate-900 rounded-bl-none"
                          }`}
                      >
                        {msg.role === "assistant" ? (
                          <Streamdown>{msg.content}</Streamdown>
                        ) : (
                          <p>{msg.content}</p>
                        )}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-200 text-slate-900 px-4 py-2 rounded-lg rounded-bl-none">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    </div>
                  )}

                  <div ref={scrollRef} />
                </div>
              </div>

              <Separator />

              {/* Input Area */}
              <CardContent className="p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask a question about this analysis..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                    disabled={loading || analyzing}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!input.trim() || loading || analyzing}
                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Info Sidebar */}
          <div className="space-y-6">
            {analysisType === "repo" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Github className="w-5 h-5" />
                    Repository
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-600">Name</p>
                    <p className="font-medium text-slate-900">{repoInfo}</p>
                  </div>

                  <Button asChild className="w-full gap-2">
                    <a
                      href={`https://github.com/${repoInfo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="w-4 h-4" />
                      View on GitHub
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}

            {analysisType === "user" && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Developer Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <p className="font-bold text-slate-900">@{userInfo}</p>
                  </div>

                  <Button asChild className="w-full gap-2">
                    <a
                      href={`https://github.com/${userInfo}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="w-4 h-4" />
                      View Profile
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
