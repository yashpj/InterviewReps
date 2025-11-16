import { Button } from "@/components/ui/button";
import { Dumbbell, Zap, Target, Users } from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="flex items-center gap-2 text-2xl font-bold text-primary">
            <Dumbbell className="h-8 w-8" />
            InterviewReps
          </a>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-foreground hover:text-primary transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-foreground hover:text-primary transition-colors">
              How It Works
            </a>
            <Button asChild>
              <a href="/dashboard">Start Training Free</a>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="container mx-auto px-4 py-20 lg:py-32 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-block">
                <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold">
                  100% Free • No Login Required
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold leading-tight">
                Don't Memorize.
                <br />
                <span className="text-primary">Metabolize.</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                You wouldn't run a marathon without training. Why interview without reps? 
                Build muscle memory and confidence through deliberate practice.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="text-lg" asChild>
                  <a href="/dashboard">Start Training Now</a>
                </Button>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mic className="h-4 w-4 text-primary" />
                  <span>Voice & Text Modes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-primary" />
                  <span>AI-Powered</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-hero rounded-2xl blur-3xl opacity-20"></div>
              <div className="relative rounded-2xl shadow-2xl w-full bg-card p-8 border">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <div className="h-2 bg-muted rounded flex-1"></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <div className="h-2 bg-muted rounded w-3/4"></div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-accent"></div>
                    <div className="h-2 bg-muted rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Train Like an Athlete</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              InterviewReps treats interviewing like the sport it is. Build confidence through repetition and conditioning.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-card p-8 rounded-xl shadow-sm hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Voice Interview Mode</h3>
              <p className="text-muted-foreground">
                Practice with our AI interviewer using your voice. Get real-time questions and build confidence speaking.
              </p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-sm hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-6">
                <Target className="h-6 w-6 text-accent" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Multiple Interview Types</h3>
              <p className="text-muted-foreground">
                From behavioral to technical, sales to system design - practice the exact interview type you need.
              </p>
            </div>
            <div className="bg-card p-8 rounded-xl shadow-sm hover:shadow-glow transition-shadow">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-2xl font-bold mb-4">100% Free Forever</h3>
              <p className="text-muted-foreground">
                No credit card, no signup, no hidden fees. Just unlimited practice whenever you need it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-hero rounded-2xl p-12 lg:p-16 text-center text-primary-foreground">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">
              Stop "Winging It." Start Training.
            </h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Join thousands of professionals who are building their interview skills through deliberate practice.
            </p>
            <Button size="lg" variant="secondary" className="text-lg" asChild>
              <a href="/dashboard">Start Your First Interview</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center gap-2 text-xl font-bold text-primary mb-4 md:mb-0">
              <Dumbbell className="h-6 w-6" />
              InterviewReps
            </div>
            <p className="text-muted-foreground">
              © 2025 InterviewReps. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;

import { Mic } from "lucide-react";
