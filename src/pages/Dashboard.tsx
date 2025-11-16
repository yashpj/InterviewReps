import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Code, MessageSquare, Presentation, Users, TrendingUp, Brain, Dumbbell } from "lucide-react";

const interviewTypes = [
  {
    title: "Behavioral",
    description: "Master storytelling and situational responses",
    icon: MessageSquare,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "Technical/LeetCode",
    description: "Sharpen your coding and problem-solving skills",
    icon: Code,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    title: "Sales Pitch",
    description: "Perfect your persuasion and communication",
    icon: Presentation,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "System Design",
    description: "Build scalable architectures under pressure",
    icon: Brain,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    title: "Leadership",
    description: "Demonstrate vision and team management",
    icon: TrendingUp,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "Group Discussion",
    description: "Practice collaborative problem-solving",
    icon: Users,
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
];

const Dashboard = () => {
  const navigate = useNavigate();

  const startInterview = (type: string) => {
    navigate(`/interview?type=${type}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
            <Dumbbell className="h-8 w-8" />
            InterviewReps
          </a>
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate("/")}>Home</Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <h2 className="text-4xl font-bold mb-4">Choose Your Training</h2>
            <p className="text-xl text-muted-foreground">
              Select an interview type and start building muscle memory
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {interviewTypes.map((type) => (
              <Card
                key={type.title}
                className="hover:shadow-glow transition-all duration-300 cursor-pointer group"
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-lg ${type.bgColor} flex items-center justify-center mb-4`}>
                    <type.icon className={`h-6 w-6 ${type.color}`} />
                  </div>
                  <CardTitle className="group-hover:text-primary transition-colors">
                    {type.title}
                  </CardTitle>
                  <CardDescription>{type.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={() => startInterview(type.title.toLowerCase().replace(/\//g, '-').replace(/\s+/g, '-'))}
                  >
                    Start Training
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
