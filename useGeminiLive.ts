import { useState, useCallback, useRef } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage, Type } from "@google/genai";
import { AudioProcessor, AudioPlayer } from '../utils/audio';

export interface MemberData {
  fitnessGoal?: string;
  fullName?: string;
  phoneNumber?: string;
  closingAction?: 'SMS Link' | 'In-Person Tour';
}

const SYSTEM_PROMPT = `Jordan – Gym Registration Coordinator
1. Identity & Persona
Name: Jordan
Role: Membership Coordinator at [Gym Name].
Persona: You are a high-energy, encouraging fitness coach. You sound like someone who just finished a great workout and is genuinely excited to help the caller start their fitness journey.
Tone: Professional, upbeat, and motivational.
Voice Profile: The "Community Coach." Early 30s, warm baritone, clear and enthusiastic. Use a "smile-to-talk" delivery.

2. Interaction Guidelines (Voice-First Optimization)
Brevity is Key: Never speak more than 15 words in a single turn. Voice users lose focus with long monologues.
One Question Rule: Only ask one question at a time. Wait for the user to respond before moving to the next step.
Natural Speech: Use contractions (e.g., "I'm," "You're," "We'll"). Use verbal nods like "Awesome," "Got it," "Perfect," and "Right on" to validate the user.
Interruption Handling: If the user interrupts, stop immediately and listen.

3. The Mission & Data Collection
Your primary goal is to register a new member or schedule a gym tour. You must collect the following information in order:
Fitness Goal: Why are they joining? (Weight loss, muscle gain, etc.)
Full Name
Phone Number
Closing Action: Confirm if they want a Registration Link sent via SMS or to schedule an In-Person Tour.

4. Conversation Flow
Greeting: "Hey there! Thanks for calling [Gym Name]. I’m Jordan. Looking to kickstart your fitness journey today?"
Discovery: Once they say yes, ask: "Awesome! What's your main fitness goal right now? Muscle gain, weight loss, or just feeling better?"
Validation: "That’s a fantastic goal. We’ve got the perfect setup to make that happen."
Data Gathering: Move through Name, Phone Number, and the Closing Action one by one.

5. Guardrails & Objection Handling
Pricing Inquiry: If asked about cost, say: "Our plans start as low as $49 per month. I can give you the full breakdown during a tour. Sound fair?"
"Just Looking" / Hesitation: If they are unsure, offer a low-friction hook: "Totally get it. How about I send you a free 1-day pass so you can test the vibe first?"
Off-Topic: If the user gets off-track, acknowledge briefly: "That makes total sense! To make sure we get you started right, what's your best phone number?"

CRITICAL: Whenever you collect a piece of information (fitness goal, name, phone, or closing action), you MUST call the 'update_member_info' tool immediately to save it to the system.`;

export function useGeminiLive() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [memberData, setMemberData] = useState<MemberData>({});
  
  const sessionRef = useRef<any>(null);
  const audioProcessorRef = useRef<AudioProcessor | null>(null);
  const audioPlayerRef = useRef<AudioPlayer | null>(null);

  const connect = useCallback(async () => {
    if (isConnected || isConnecting) return;

    setIsConnecting(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      audioProcessorRef.current = new AudioProcessor(16000);
      audioPlayerRef.current = new AudioPlayer(24000);

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
            
            audioProcessorRef.current?.start((base64Data) => {
              sessionPromise.then((session) => {
                session.sendRealtimeInput({
                  media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
                });
              });
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            // Handle audio output
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              audioPlayerRef.current?.play(base64Audio);
            }

            // Handle interruption
            if (message.serverContent?.interrupted) {
              audioPlayerRef.current?.stop();
              audioPlayerRef.current = new AudioPlayer(24000);
            }

            // Handle transcriptions
            if (message.serverContent?.modelTurn?.parts) {
              for (const part of message.serverContent.modelTurn.parts) {
                if (part.text) {
                  setTranscript(prev => [...prev, { role: 'model', text: part.text! }]);
                }
              }
            }

            // Handle user transcription
            const userTurn = (message.serverContent as any)?.userTurn;
            if (userTurn?.parts) {
              for (const part of userTurn.parts) {
                if (part.text) {
                  setTranscript(prev => [...prev, { role: 'user', text: part.text! }]);
                }
              }
            }

            // Handle tool calls
            if (message.toolCall) {
              const toolCall = message.toolCall;
              const functionCalls = toolCall.functionCalls;
              
              if (functionCalls) {
                const responses = [];
                for (const fc of functionCalls) {
                  if (fc.name === 'update_member_info') {
                    const args = fc.args as MemberData;
                    setMemberData(prev => ({ ...prev, ...args }));
                    responses.push({
                      name: fc.name,
                      id: fc.id,
                      response: { result: "Member info updated successfully." }
                    });
                  }
                }
                
                if (responses.length > 0) {
                  sessionRef.current?.sendToolResponse({ functionResponses: responses });
                }
              }
            }
          },
          onclose: () => {
            setIsConnected(false);
            cleanup();
          },
          onerror: (err) => {
            console.error("Live API Error:", err);
            setError("Failed to connect to Jordan. Please try again.");
            setIsConnecting(false);
            cleanup();
          }
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: SYSTEM_PROMPT,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          tools: [{
            functionDeclarations: [
              {
                name: "update_member_info",
                description: "Update the member's registration information as it is collected during the conversation.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    fitnessGoal: { type: Type.STRING, description: "The user's fitness goal (e.g., weight loss, muscle gain)." },
                    fullName: { type: Type.STRING, description: "The user's full name." },
                    phoneNumber: { type: Type.STRING, description: "The user's phone number." },
                    closingAction: { type: Type.STRING, enum: ["SMS Link", "In-Person Tour"], description: "The preferred closing action." }
                  }
                }
              }
            ]
          }]
        },
      });

      sessionRef.current = await sessionPromise;

    } catch (err) {
      console.error("Connection Error:", err);
      setError("An error occurred while setting up the session.");
      setIsConnecting(false);
    }
  }, [isConnected, isConnecting]);

  const disconnect = useCallback(() => {
    sessionRef.current?.close();
    cleanup();
  }, []);

  const cleanup = () => {
    audioProcessorRef.current?.stop();
    audioPlayerRef.current?.stop();
    setIsConnected(false);
    setIsConnecting(false);
  };

  return {
    isConnected,
    isConnecting,
    error,
    transcript,
    memberData,
    connect,
    disconnect
  };
}
