import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, MessageSquare, Mic } from "lucide-react";
import VoiceInterview from "@/components/interview/VoiceInterview";

const interviewTypes = {
  behavioral: "Behavioral Interview",
  "technical-leetcode": "Technical/LeetCode",
  "sales-pitch": "Sales Pitch",
  "system-design": "System Design",
  leadership: "Leadership",
  "group-discussion": "Group Discussion",
};

const InterviewPractice = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "behavioral";
  const [mode, setMode] = useState<"text" | "voice">("voice");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {interviewTypes[type as keyof typeof interviewTypes] || "Interview Practice"}
            </h1>
            <p className="text-sm text-muted-foreground">Practice Mode</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card className="max-w-5xl mx-auto h-[calc(100vh-12rem)]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Choose Your Practice Mode</CardTitle>
                <CardDescription>
                  Practice with AI via voice conversation (recommended)
                </CardDescription>
              </div>
              <Tabs value={mode} onValueChange={(v) => setMode(v as "text" | "voice")}>
                <TabsList>
                  <TabsTrigger value="voice" className="gap-2">
                    <Mic className="h-4 w-4" />
                    Voice
                  </TabsTrigger>
                  <TabsTrigger value="text" className="gap-2" disabled>
                    <MessageSquare className="h-4 w-4" />
                    Text (Coming Soon)
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent className="h-[calc(100%-5rem)]">
            {mode === "voice" && <VoiceInterview interviewType={type} />}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default InterviewPractice;
