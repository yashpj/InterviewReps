import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface VoiceInterviewProps {
  interviewType: string;
}

const VoiceInterview = ({ interviewType }: VoiceInterviewProps) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [answerFeedback, setAnswerFeedback] = useState("");
  
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const { toast } = useToast();
  const isProcessingAnswer = useRef(false);
  const silenceTimer = useRef<NodeJS.Timeout | null>(null);
  const lastSpeechTime = useRef<number>(Date.now());

  const interviewQuestions: Record<string, string[]> = {
    behavioral: [
      "Tell me about a time when you faced a significant challenge at work. How did you handle it?",
      "Describe a situation where you had to work with a difficult team member.",
      "Can you give me an example of a goal you set and how you achieved it?",
      "Tell me about a time when you made a mistake. What did you learn from it?",
      "Describe a time when you had to meet a tight deadline. How did you manage it?",
      "Tell me about a situation where you had to adapt to significant changes at work.",
      "Can you share an example of when you went above and beyond your job responsibilities?",
      "Describe a time when you had to resolve a conflict in your team.",
    ],
    technical: [
      "Explain how you would reverse a linked list.",
      "What's the difference between a stack and a queue? When would you use each?",
      "How would you detect a cycle in a linked list?",
      "Explain the concept of Big O notation and why it matters.",
      "What's the difference between an array and a linked list?",
      "How would you implement a hash table?",
      "Explain what recursion is and give an example.",
      "What's the difference between breadth-first and depth-first search?",
    ],
    sales: [
      "How would you handle a customer who says your product is too expensive?",
      "Tell me about your most successful sale. What made it successful?",
      "How do you build rapport with new clients?",
      "What's your approach to closing a deal?",
      "How do you handle rejection in sales?",
      "Describe your sales process from lead to close.",
      "How would you upsell to an existing customer?",
      "What metrics do you track to measure your sales performance?",
    ],
    "system-design": [
      "How would you design a URL shortening service like bit.ly?",
      "Explain how you'd design a notification system for millions of users.",
      "How would you build a rate limiter?",
      "Design a caching system for a high-traffic website.",
      "How would you design a parking lot system?",
      "Explain how you'd design a social media feed.",
      "How would you build a distributed file storage system?",
      "Design a real-time chat application.",
    ],
    leadership: [
      "How do you motivate a team that's facing a tight deadline?",
      "Describe your leadership style and give an example of when it was effective.",
      "How do you handle conflicts within your team?",
      "Tell me about a time when you had to make an unpopular decision.",
      "How do you develop team members and help them grow?",
      "Describe a situation where you had to lead through change.",
      "How do you prioritize tasks when everything seems urgent?",
      "Tell me about a time you had to give difficult feedback to someone.",
    ],
    group: [
      "Let's discuss how to improve remote work productivity in modern organizations.",
      "Should companies prioritize growth or profitability? Let's explore different perspectives.",
      "How can businesses balance innovation with sustainability?",
      "What are the ethical implications of AI in the workplace?",
      "How should companies approach diversity and inclusion initiatives?",
      "What's the future of work in the next 10 years?",
    ],
  };

  // Shuffle and select random questions
  const shuffleArray = (array: string[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const allQuestions = interviewQuestions[interviewType] || interviewQuestions.behavioral;
  const currentQuestions = shuffleArray(allQuestions).slice(0, 4); // Pick 4 random questions
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  useEffect(() => {
    // Check if browser supports Web Speech API
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      toast({
        title: "Speech Recognition Not Supported",
        description: "Please use Chrome, Edge, or Safari for voice interviews.",
        variant: "destructive",
      });
      return;
    }

    // Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;  // CRITICAL: Prevent multiple result events
    recognition.interimResults = false;  // Only get final results
    recognition.lang = 'en-US';

    recognition.onresult = (event: any) => {
      // Get the final transcript
      let finalTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }

      if (finalTranscript.trim()) {
        // Add to current answer
        setCurrentAnswer(prev => prev + finalTranscript);
        
        // Show in transcript
        setTranscript(prev => prev + '\nYou: ' + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'no-speech') {
        toast({
          title: "No Speech Detected",
          description: "Please speak into your microphone.",
        });
      }
    };

    recognition.onend = () => {
      // Auto-restart if still listening (allows continuous speech collection)
      if (isListening && !isProcessingAnswer.current) {
        setTimeout(() => {
          try {
            recognition.start();
          } catch (e) {
            console.log('Recognition restart skipped');
          }
        }, 100);
      }
    };

    recognitionRef.current = recognition;
    synthRef.current = window.speechSynthesis;

    // Start with first question
    setTimeout(() => {
      speakText(currentQuestions[0]);
    }, 1000);

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
      if (silenceTimer.current) {
        clearTimeout(silenceTimer.current);
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (!synthRef.current) return;

    // Cancel any ongoing speech
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setTranscript(prev => prev + '\nInterviewer: ' + text);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
    };

    synthRef.current.speak(utterance);
  };

  const generateAnswerFeedback = async (answer: string, question: string) => {
    try {
      // Call Claude API for real evaluation
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 300,
          messages: [
            {
              role: "user",
              content: `You are an expert interview coach. Evaluate this interview answer and provide brief, actionable feedback (2-3 sentences max).

Question: ${question}

Candidate's Answer: ${answer}

Provide specific feedback on:
1. Structure (did they use STAR method?)
2. Specificity (concrete examples?)
3. Impact (measurable outcomes?)

Keep it encouraging but honest. Be concise.`
            }
          ]
        })
      });

      const data = await response.json();
      return data.content[0].text;
    } catch (error) {
      console.error('Failed to get AI feedback:', error);
      // Fallback to simple feedback
      const wordCount = answer.trim().split(/\s+/).length;
      if (wordCount < 20) {
        return "Good start! Try to provide more details using the STAR method: Situation, Task, Action, and Result.";
      } else if (wordCount < 50) {
        return "Nice answer! Consider adding more specific examples and measurable outcomes to make it stronger.";
      } else {
        return "Great detailed response! Make sure you clearly stated the impact and results of your actions.";
      }
    }
  };

  const generateFeedback = () => {
    const answers = transcript.split('\n').filter(line => line.startsWith('You:'));
    const feedbackText = `Interview Complete! 🎉

Here's your detailed feedback:

📊 Summary:
• Total Questions: ${currentQuestions.length}
• Questions Answered: ${currentQuestionIndex + 1}
• Interview Type: ${interviewType.charAt(0).toUpperCase() + interviewType.slice(1)}

✅ Strengths:
• You participated actively in the interview
• You provided responses to the questions
• You practiced speaking out loud
• You completed ${Math.round(((currentQuestionIndex + 1) / currentQuestions.length) * 100)}% of the interview

💡 Areas for Improvement:
• Provide more structured answers using the STAR method:
  - Situation: Set the context
  - Task: Explain your responsibility
  - Action: Describe what you did
  - Result: Share the outcome
• Take a moment to organize your thoughts before answering
• Give more specific examples with details and measurable outcomes
• Keep answers focused and relevant to the question asked
• Aim for 1-2 minute responses (not too short, not too long)

🎯 Tips for Your Next Interview:
1. Listen carefully to the entire question before responding
2. Take 2-3 seconds to think and structure your answer
3. Use the STAR method for behavioral questions
4. Include specific numbers, metrics, or timeframes when possible
5. Practice speaking clearly and at a moderate pace
6. End with the positive result or learning outcome

📝 Your Full Transcript:
${transcript}

Keep practicing! Each interview makes you better. 💪

Remember: The best interviewees aren't born - they're made through practice!
    `;
    
    return feedbackText;
  };

  const askNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    if (nextIndex < currentQuestions.length) {
      setCurrentQuestionIndex(nextIndex);
      setTimeout(() => {
        speakText(currentQuestions[nextIndex]);
      }, 500);
    } else {
      // Interview complete - provide feedback
      const feedbackText = generateFeedback();
      setFeedback(feedbackText);
      setShowFeedback(true);
      speakText("Thank you for completing the interview. Great job! You can view your detailed feedback on screen now.");
      stopInterview();
    }
  };

  const startInterview = () => {
    if (!isSupported || !recognitionRef.current) return;

    try {
      recognitionRef.current.start();
      setIsListening(true);
      toast({
        title: "Interview Started",
        description: "Speak your answers clearly into the microphone.",
      });
    } catch (error) {
      console.error('Error starting recognition:', error);
      toast({
        title: "Error",
        description: "Failed to start voice recognition.",
        variant: "destructive",
      });
    }
  };

  const stopInterview = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    if (silenceTimer.current) {
      clearTimeout(silenceTimer.current);
    }
    isProcessingAnswer.current = false;
    setIsListening(false);
    setIsSpeaking(false);
  };

  const toggleMute = () => {
    if (synthRef.current) {
      if (isSpeaking) {
        synthRef.current.cancel();
        setIsSpeaking(false);
      }
    }
  };

  if (!isSupported) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Card className="p-8 max-w-2xl w-full text-center">
          <h3 className="text-2xl font-bold mb-4">Browser Not Supported</h3>
          <p className="text-muted-foreground mb-4">
            Voice interviews require Web Speech API support.
            Please use Chrome, Edge, or Safari.
          </p>
          <Button onClick={() => window.location.reload()}>
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 space-y-6">
      {showFeedback ? (
        <Card className="p-8 max-w-4xl w-full max-h-[80vh] overflow-y-auto">
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-3xl font-bold mb-2">🎉 Interview Complete!</h2>
              <p className="text-muted-foreground">Here's your detailed feedback</p>
            </div>
            
            <div className="bg-muted p-6 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm font-sans">{feedback}</pre>
            </div>

            <div className="flex gap-4 justify-center">
              <Button 
                size="lg"
                onClick={() => {
                  setShowFeedback(false);
                  setTranscript("");
                  setCurrentQuestionIndex(0);
                  isProcessingAnswer.current = false;
                  if (silenceTimer.current) {
                    clearTimeout(silenceTimer.current);
                  }
                  setTimeout(() => {
                    speakText(currentQuestions[0]);
                  }, 1000);
                }}
              >
                Practice Again
              </Button>
              <Button 
                size="lg"
                variant="outline"
                onClick={() => {
                  const blob = new Blob([feedback], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `interview-feedback-${Date.now()}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download Feedback
              </Button>
              <Button 
                size="lg"
                variant="secondary"
                onClick={() => window.location.href = '/dashboard'}
              >
                Try Different Interview
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 max-w-2xl w-full">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                isSpeaking ? "bg-accent animate-pulse" : isListening ? "bg-primary/20" : "bg-muted"
              }`}>
                {isListening ? (
                  <Mic className="w-12 h-12 text-primary" />
                ) : (
                  <MicOff className="w-12 h-12 text-muted-foreground" />
                )}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-2">
                {!isListening && currentQuestionIndex === 0 ? "Ready to Start" : 
                 isListening ? "Interview in Progress" : "Interview Paused"}
              </h3>
              <p className="text-muted-foreground">
                {isSpeaking ? "Interviewer is speaking..." : 
                 isListening ? "Your turn to speak" : 
                 "Click the button below to begin"}
              </p>
            </div>

            {transcript && (
              <div className="bg-muted p-4 rounded-lg max-h-64 overflow-y-auto text-left">
                <p className="text-sm whitespace-pre-wrap">{transcript}</p>
              </div>
            )}

            {answerFeedback && (
              <div className="bg-green-50 border border-green-200 p-4 rounded-lg text-left">
                <p className="text-sm font-semibold text-green-800 mb-1">💡 Quick Feedback:</p>
                <p className="text-sm text-green-700">{answerFeedback}</p>
              </div>
            )}

            <div className="flex gap-4 justify-center">
              {!isListening ? (
                <Button size="lg" onClick={startInterview}>
                  <Mic className="mr-2 h-5 w-5" />
                  Start Interview
                </Button>
              ) : (
                <>
                  <Button size="lg" variant="destructive" onClick={stopInterview}>
                    <MicOff className="mr-2 h-5 w-5" />
                    End Interview
                  </Button>
                  <Button 
                    size="lg" 
                    variant="default"
                    onClick={async () => {
                      if (isProcessingAnswer.current) return;
                      
                      isProcessingAnswer.current = true;
                      
                      // Stop listening
                      try {
                        recognitionRef.current?.stop();
                      } catch (e) {}
                      
                      // Get feedback from Claude API
                      setAnswerFeedback("Evaluating your answer...");
                      
                      const question = currentQuestions[currentQuestionIndex];
                      const feedback = await generateAnswerFeedback(currentAnswer, question);
                      setAnswerFeedback(feedback);
                      
                      // Speak feedback
                      speakText(feedback);
                      
                      // Wait for feedback, then next question
                      setTimeout(() => {
                        setCurrentAnswer("");
                        setAnswerFeedback("");
                        askNextQuestion();
                        
                        // Restart recognition after question
                        setTimeout(() => {
                          isProcessingAnswer.current = false;
                          if (isListening) {
                            try {
                              recognitionRef.current?.start();
                            } catch (e) {}
                          }
                        }, 4000);
                      }, 8000);
                    }}
                    disabled={!currentAnswer.trim()}
                  >
                    ✓ Done Answering
                  </Button>
                  <Button size="lg" variant="outline" onClick={toggleMute}>
                    {isSpeaking ? (
                      <>
                        <VolumeX className="mr-2 h-5 w-5" />
                        Mute
                      </>
                    ) : (
                      <>
                        <Volume2 className="mr-2 h-5 w-5" />
                        Unmuted
                      </>
                    )}
                  </Button>
                </>
              )}
            </div>

            <div className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {currentQuestions.length}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default VoiceInterview;
