import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Mic, MicOff, Volume2, VolumeX, Loader2, Wand2, SendHorizonal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const VITE_GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

// Helper function to call the Gemini API
const callGeminiAPI = async (payload: any) => {
  console.log("Attempting API call. Key read as:", VITE_GEMINI_API_KEY ? "key_is_present" : "key_is_MISSING_or_empty");
  
  let delay = 1000;
  for (let i = 0; i < 3; i++) {
    try {
      const apiKey = VITE_GEMINI_API_KEY || ""; 
      
      if (!apiKey) {
        throw new Error("VITE_GEMINI_API_KEY is not set. Please add it to your .env.local file.");
      }

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (response.status === 429 || response.status >= 500) {
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
          continue; 
        }
        
        const errorBody = await response.text(); 
        console.error("API Error Details:", {
          status: response.status,
          statusText: response.statusText,
          body: errorBody
        });
        throw new Error(`API error: ${response.status} ${response.statusText}. Check console for details.`);
      }

      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error("Invalid API response structure");
      }
      return text; 
    } catch (error) {
      if (i === 2) { 
        console.error("Gemini API call failed:", error);
        throw error;
      }
    }
  }
  throw new Error("API call failed after retries");
};


const VoiceInterview = ({ interviewType }: VoiceInterviewProps) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(false); 
  const [loadingMessage, setLoadingMessage] = useState("");
  const [latestAnswer, setLatestAnswer] = useState(""); 

  const [currentQuestions, setCurrentQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const isSpeakingRef = useRef(isSpeaking);
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const { toast } = useToast();

  const handleResultRef = useRef((event: any) => {});
  const handleEndRef = useRef(() => {});
  const handleSubmitRef = useRef(async () => {});

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    generateQuestions();
  }, [interviewType]);

  const generateQuestions = async () => {
    setIsLoading(true);
    setLoadingMessage(`Generating ${interviewType} questions...`);
    setTranscript(""); 
    setShowFeedback(false);
    setLatestAnswer("");
    setCurrentQuestionIndex(0); // Reset index to 0
    
    const systemPrompt = "You are an expert HR manager and interview coach.";
    const userQuery = `Generate a list of 2 *easy, foundational* interview questions for a mock interview.
    The interview type is: **${interviewType}**.
    The questions MUST be specific to this interview type. For example, if the type is 'sales', ask about sales scenarios, not just generic behavioral questions.
    
    Return ONLY the questions, separated by newlines.
    Do not include any other text, pre-amble, or numbering like "1.", "2.", etc.
    Just the questions, each on a new line.`;

    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    try {
      const resultText = await callGeminiAPI(payload);
      const questions = resultText.split('\n').filter(q => q.trim().length > 0);
      
      if (questions.length === 0) throw new Error("No questions generated");

      setCurrentQuestions(questions);
      // --- FIX: Do not show the question. Just show a ready message. ---
      setTranscript("Click 'Start Interview' to begin.");
      
    } catch (error) {
      console.error("Failed to generate questions:", error);
      toast({
        title: "Error: Failed to load AI questions",
        description: "Please check your console (F12) and ensure your VITE_GEMINI_API_KEY is correct.",
        variant: "destructive",
        duration: 10000,
      });
    } finally {
      setIsLoading(false);
      setLoadingMessage("");
    }
  };

  
  // This is the *final* feedback function
  const generateAIFeedback = useCallback(async () => {
    const systemPrompt = `You are an expert ${interviewType} interview coach, providing a final summary report.
The user has just completed a mock interview.
Your task is to provide a *final, summary* feedback report in Markdown.

Your feedback MUST include the following sections:
1.  **Overall Summary:** A brief, encouraging overview of their performance across all answers.
2.  **✅ What Went Well:** 2-3 specific points on their strengths.
3.  **💡 Areas for Improvement:** 2-3 specific, actionable points for improvement.
4.  **🎯 Example Revisions:** Pick ONE of the user's weaker answers and show how it could be improved (e.g., using the STAR method).
5.  **Final Tip:** A final encouraging sentence.`;

    const userQuery = `Here is my full interview transcript for the ${interviewType} interview:
---
${transcript}
---
Please provide your final summary feedback.`;

    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };
    return await callGeminiAPI(payload);
  }, [interviewType, transcript]); // Depends on transcript and type

  const speakText = useCallback((text: string, onEndCallback?: () => void) => {
    if (!synthRef.current || !text) {
      if (onEndCallback) onEndCallback();
      return;
    }

    setIsListening(false);
    setIsSpeaking(true); 
    
    synthRef.current.cancel(); 

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onend = () => {
      setIsSpeaking(false); 
      if (onEndCallback) {
        onEndCallback();
      }
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsSpeaking(false);
      if (onEndCallback) {
        onEndCallback(); 
      }
    };
    
    setTimeout(() => {
       synthRef.current!.speak(utterance);
    }, 100);
  }, []); // This function has no dependencies on state

  const stopInterview = useCallback(() => {
    setIsListening(false); 
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
  }, []); // No dependencies

  const askNextQuestion = useCallback(async () => {
      setLatestAnswer(""); 
      const nextIndex = currentQuestionIndex + 1;

      if (nextIndex < currentQuestions.length) {
        setCurrentQuestionIndex(nextIndex); 
        setTimeout(() => {
          const nextQuestion = currentQuestions[nextIndex];
          setTranscript(prev => prev + `\nInterviewer: ${nextQuestion}`);
          speakText(nextQuestion, () => {
             setIsListening(true); 
          });
        }, 500);
      } else {
        // Interview complete
        setIsLoading(true);
        setLoadingMessage("Analyzing your answers...");
        speakText("Thank you for completing the interview. I am now analyzing your responses to generate your final feedback.", () => {
          generateAIFeedback().then(feedbackText => {
            setFeedback(feedbackText);
            setShowFeedback(true);
            setIsLoading(false);
            setLoadingMessage("");
          }).catch(error => {
            console.error("Failed to generate final feedback:", error);
            setFeedback("Sorry, I was unable to generate final feedback.");
            setShowFeedback(true);
            setIsLoading(false);
            setLoadingMessage("");
          });
        });
    }
  }, [currentQuestionIndex, currentQuestions, generateAIFeedback, speakText]); 

  const generateImmediateFeedback = useCallback(async () => {
    if (!latestAnswer.trim()) {
      return "It seems you didn't provide an answer. Let's move to the next question.";
    }

    const systemPrompt = `You are an encouraging interview coach. The user just answered a question.
Give them 1-2 sentences of *immediate* feedback.
Focus on one positive and one area for improvement. Be concise and constructive.
Start directly with the feedback (e.g., "That was a good start...", "You did well explaining...").`;
    
    const userQuery = `Question: "${currentQuestions[currentQuestionIndex]}"
My Answer: "${latestAnswer}"

Please provide 1-2 sentences of feedback on my answer.`;
    
    const payload = {
      contents: [{ parts: [{ text: userQuery }] }],
      systemInstruction: { parts: [{ text: systemPrompt }] },
    };

    return await callGeminiAPI(payload);
  }, [latestAnswer, currentQuestions, currentQuestionIndex]); 

  const handleAnswerSubmission = useCallback(async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    setIsLoading(true);
    setLoadingMessage("Analyzing answer...");

    try {
      const immediateFeedback = await generateImmediateFeedback();
      setTranscript(prev => prev + `\nInterviewer (Feedback): ${immediateFeedback}`);
      
      speakText(immediateFeedback, () => {
        askNextQuestion(); 
      });

    } catch (error) {
      console.error("Failed to get immediate feedback:", error);
      toast({
        title: "Feedback Error",
        description: "Couldn't generate feedback. Moving to next question.",
        variant: "destructive"
      });
      askNextQuestion();
    } finally {
      setIsLoading(false);
      setLoadingMessage("");
    }
  }, [generateImmediateFeedback, speakText, askNextQuestion]); 

  useEffect(() => {
    handleSubmitRef.current = handleAnswerSubmission;

    handleResultRef.current = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcriptPart = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcriptPart + ' ';
        }
      }

      if (finalTranscript && !isSpeakingRef.current) {
        setTranscript(prev => prev + ' ' + finalTranscript);
        setLatestAnswer(prev => prev + ' ' + finalTranscript);
      }
    };

    handleEndRef.current = () => {
      if (isListening && !isSpeakingRef.current) {
        try { recognitionRef.current?.start(); } catch (e) { /* ignore */ }
      }
    };
  }, [isListening, latestAnswer, handleAnswerSubmission]);


  useEffect(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setIsSupported(false);
      toast({
        title: "Speech Recognition Not Supported",
        description: "Please use Chrome, Edge, or Safari for voice interviews.",
        variant: "destructive",
      });
      return;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => handleResultRef.current(event);
    recognition.onend = () => handleEndRef.current();
    recognition.onerror = (event: any) => {
      if (event.error !== 'no-speech') {
        console.error('Speech recognition error:', event.error);
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognition) {
        recognition.stop();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [toast]); 


  useEffect(() => {
    if (!recognitionRef.current) {
      return;
    }

    if (isListening && !isSpeaking) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn("Recognition failed to start:", e);
      }
    } else {
      recognitionRef.current.stop();
    }
  }, [isListening, isSpeaking]); 


  const startInterview = () => {
    if (!isSupported || !recognitionRef.current || currentQuestions.length === 0) {
      if(!isSupported) toast({title: "Error", description: "Browser not supported.", variant: "destructive"});
      if(!recognitionRef.current) toast({title: "Error", description: "Speech engine not ready.", variant: "destructive"});
      if(currentQuestions.length === 0) toast({title: "Error", description: "Questions not loaded.", variant: "destructive"});
      return;
    }
    
    toast({
      title: "Interview Started",
      description: "Speak your answers clearly.",
    });

    // --- FIX: Set the transcript *now*, as we speak it. ---
    const firstQuestion = currentQuestions[currentQuestionIndex];
    setTranscript(`Interviewer: ${firstQuestion}`);
    speakText(firstQuestion, () => {
      setIsListening(true);
    });
  };

  // --- JSX RENDER PART (Unchanged) ---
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
              <p className="text-muted-foreground">Here's your detailed AI feedback</p>
            </div>
            
            <div className="bg-muted p-6 rounded-lg prose prose-sm max-w-none">
              <pre className="whitespace-pre-wrap text-sm font-sans">{feedback}</pre>
            </div>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" onClick={generateQuestions}>
                <Wand2 className="mr-2 h-5 w-5" />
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
                {isLoading ? (
                  <Loader2 className="w-12 h-12 text-primary animate-spin" />
                ) : isListening ? (
                  <Mic className="w-12 h-12 text-primary" />
                ) : (
                  <MicOff className="w-12 h-12 text-muted-foreground" />
                )}
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-bold mb-2">
                {isLoading ? loadingMessage :
                 !isListening && currentQuestions.length > 0 ? "Ready to Start" : 
                 isListening ? "Interview in Progress" : "Interview Paused"}
              </h3>
              <p className="text-muted-foreground">
                {isSpeaking ? "Interviewer is speaking..." : 
                 isListening ? "Your turn to speak" : 
                 isLoading ? "Please wait..." : "Click Start to begin"}
              </p>
            </div>

            {transcript && (
              <div className="bg-muted p-4 rounded-lg max-h-64 overflow-y-auto text-left">
                <pre 
                  className="whitespace-pre-wrap text-sm font-sans"
                  ref={el => el?.scrollIntoView({ behavior: 'smooth', block: 'end' })}
                >
                  {transcript}
                </pre>
              </div>
            )}

            <div className="flex gap-4 justify-center">
              {!isListening ? (
                <Button 
                  size="lg" 
                  onClick={startInterview} 
                  disabled={isLoading || currentQuestions.length === 0 || !isSupported}
                >
                  <Mic className="mr-2 h-5 w-5" />
                  Start Interview
                </Button>
              ) : (
                <>
                <Button 
                  size="lg" 
                  onClick={() => handleSubmitRef.current()} 
                  disabled={isLoading || !latestAnswer.trim()}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <SendHorizonal className="mr-2 h-5 w-5" />
                  Submit Answer
                </Button>
                <Button size="lg" variant="destructive" onClick={stopInterview} disabled={isLoading}>
                  <MicOff className="mr-2 h-5 w-5" />
                  End Interview
                </Button>
                </>
              )}
            </div>

            <div className="text-sm text-muted-foreground">
              {currentQuestions.length > 0 && !showFeedback &&
                `Question ${currentQuestionIndex + 1} of ${currentQuestions.length}`
              }
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default VoiceInterview;