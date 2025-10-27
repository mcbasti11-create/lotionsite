

import React, { useState, useRef, useEffect } from 'react';
import { generateAiImage, generateChatResponse, ChatHistoryItem, editContentWithAi } from '../services/geminiService';
import { SparklesIcon, PaperClipIcon, PaperAirplaneIcon, XIcon, ClockCounterClockwiseIcon, ArrowPathIcon, CheckIcon } from './icons';
import { ChatMessage } from '../types';
import { useLotionContext } from '../context/LotionContext';
import ChatHistoryModal from './ChatHistoryModal';

interface AiChatbotProps {
  pageId: string;
  pageTitle: string;
  pageContent: string;
  onUpdateContent: (newContent: string) => void;
  onInsertImage: (imageDataUrl: string) => void;
}

const AiChatbot: React.FC<AiChatbotProps> = ({ pageId, pageTitle, pageContent, onUpdateContent, onInsertImage }) => {
  const { user, chatUsage, incrementChatUsage, addMessageToChatHistory } = useLotionContext();
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const isLimitReached = chatUsage.count >= chatUsage.limit;

  useEffect(() => {
    // Scroll to bottom when history changes
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history, isLoading]);
  
  // Initialize with welcome message
  useEffect(() => {
    const welcomeMessage: ChatMessage = {
      role: 'model',
      text: "Hallo! Ich bin dein KI-Assistent. Wie kann ich dir bei diesen Notizen helfen?",
      timestamp: new Date().toISOString(),
    };
    setHistory([welcomeMessage]);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const removeAttachment = () => {
    setAttachedFile(null);
    if(previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }
  
  const imagePromptKeywords = /^(generiere|erstelle|zeichne|mache|zeige mir)\s(ein(e(s)?)?\s)?(Bild|Foto)\s(von|über)/i;
  const editPromptKeywords = /^(bearbeite|ändere|füge\s+(hinzu|ein)|lösche|entferne|korrigiere|verbessere|erweitere|kürze|formatiere|schreibe\s+um|ergänze)/i;

  const startNewChat = () => {
    setHistory([{
      role: 'model',
      text: "Hallo! Ich bin dein KI-Assistent. Wie kann ich dir bei diesen Notizen helfen?",
      timestamp: new Date().toISOString(),
    }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading || isLimitReached) return;

    setIsLoading(true);
    incrementChatUsage();
    
    const pageContext = { pageId, pageTitle };
    const userMessage: ChatMessage = {
      role: 'user',
      text: prompt,
      image: previewUrl ?? undefined,
      timestamp: new Date().toISOString(),
      pageContext,
    };
    setHistory(prev => [...prev, userMessage]);
    addMessageToChatHistory(userMessage);
    
    // Reset inputs
    const currentPrompt = prompt;
    setPrompt('');
    removeAttachment();
    
    // Handle content editing as a special case
    if (editPromptKeywords.test(currentPrompt) && pageContent.trim()) {
      try {
        const editedContent = await editContentWithAi(pageContent, currentPrompt);
        
        // Update the content immediately
        onUpdateContent(editedContent);
        
        const aiEditMessage: ChatMessage = {
          role: 'model',
          text: '✅ Ich habe deine Notizen bearbeitet. Die Änderungen wurden direkt im Editor angewendet.',
          timestamp: new Date().toISOString(),
          pageContext,
        };
        setHistory(prev => [...prev, aiEditMessage]);
        addMessageToChatHistory(aiEditMessage);
      } catch(error) {
        const errorMessage = error instanceof Error ? error.message : "Ein unbekannter Fehler ist aufgetreten.";
        const aiErrorMessage: ChatMessage = {
          role: 'model',
          text: `Entschuldigung, ich konnte die Notizen nicht bearbeiten. Fehler: ${errorMessage}`,
          timestamp: new Date().toISOString(),
          pageContext,
        };
        setHistory(prev => [...prev, aiErrorMessage]);
        addMessageToChatHistory(aiErrorMessage);
      } finally {
        setIsLoading(false);
        return;
      }
    }
    
    // Handle image generation as a special case
    if (imagePromptKeywords.test(currentPrompt) && !attachedFile) {
      try {
        const base64Data = await generateAiImage(currentPrompt);
        const imageUrl = `data:image/jpeg;base64,${base64Data}`;
        const aiImageMessage: ChatMessage = {
          role: 'model',
          text: 'Hier ist das Bild, das du angefordert hast.',
          image: imageUrl,
          timestamp: new Date().toISOString(),
          pageContext,
        };
        setHistory(prev => [...prev, aiImageMessage]);
        addMessageToChatHistory(aiImageMessage);
      } catch(error) {
        const errorMessage = error instanceof Error ? error.message : "Ein unbekannter Fehler ist aufgetreten.";
        const aiErrorMessage: ChatMessage = {
          role: 'model',
          text: `Entschuldigung, ich konnte das Bild nicht erstellen. Fehler: ${errorMessage}`,
          timestamp: new Date().toISOString(),
          pageContext,
        };
        setHistory(prev => [...prev, aiErrorMessage]);
        addMessageToChatHistory(aiErrorMessage);
      } finally {
        setIsLoading(false);
        return;
      }
    }

    // Use stateless approach with the service function
    try {
      // Prepare the conversation history for context
      const chatHistory: ChatHistoryItem[] = history
        .slice(-6) // Only use the last 6 messages for context
        .map(msg => ({
          role: msg.role,
          text: msg.text
        }));
      
      // Add system instruction
      const systemInstruction = `Du bist ein hilfreicher KI-Assistent in einer Notiz-App namens Lotion. Der Benutzer befindet sich gerade auf einer Seite mit dem folgenden Inhalt. Nutze dies als Kontext für deine Unterhaltung, aber gib es nicht einfach wieder, es sei denn, du wirst dazu aufgefordert. Der Benutzer heißt ${user.firstName || 'Student'}.

WICHTIG: Wenn der Benutzer möchte, dass du die Notizen bearbeitest (z.B. "Bearbeite meine Notizen...", "Füge einen Absatz hinzu...", "Korrigiere die Rechtschreibung..."), dann antworte mit einem Hinweis, dass er Befehle wie "Bearbeite die Notizen und füge..." oder "Korrigiere die Rechtschreibung in den Notizen" verwenden soll. Diese Befehle werden die Notizen direkt im Editor ändern.

Aktueller Notizinhalt:
---
${pageContent}
---`;

      // Generate content with history context using the service function
      const responseText = await generateChatResponse(currentPrompt, chatHistory, systemInstruction);
      
      const aiResponseMessage: ChatMessage = {
        role: 'model',
        text: responseText,
        timestamp: new Date().toISOString(),
        pageContext,
      };
      
      setHistory(prev => [...prev, aiResponseMessage]);
      addMessageToChatHistory(aiResponseMessage);
    } catch (error) {
      console.error("Gemini API Fehler:", error);
      
      // Get a more specific error message if possible
      let errorMessage = "Entschuldigung, es ist ein Fehler aufgetreten. Bitte versuche es erneut oder starte einen neuen Chat.";
      
      if (error instanceof Error) {
        // Log detailed error for debugging
        console.error("Error details:", error.message);
        
        // Check for specific error types
        if (error.message.includes("API key")) {
          errorMessage = "Fehler mit dem API-Schlüssel. Bitte überprüfe die Einstellungen.";
        } else if (error.message.includes("network") || error.message.includes("timeout")) {
          errorMessage = "Netzwerkfehler. Bitte überprüfe deine Internetverbindung und versuche es erneut.";
        } else if (error.message.includes("quota") || error.message.includes("rate limit")) {
          errorMessage = "API-Limit erreicht. Bitte versuche es später erneut.";
        }
      }
      
      // Show error to user
      const aiErrorMessage: ChatMessage = {
        role: 'model',
        text: errorMessage,
        timestamp: new Date().toISOString(),
        pageContext,
      };
      setHistory(prev => [...prev, aiErrorMessage]);
      addMessageToChatHistory(aiErrorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <>
    {isHistoryOpen && <ChatHistoryModal onClose={() => setIsHistoryOpen(false)} />}
    <div className="w-96 border-l border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-800">
        <div className="font-bold text-lg p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center">
                <SparklesIcon className="mr-2 text-primary-500"/> KI-Assistent
            </div>
            <div className="flex items-center">
                <button onClick={startNewChat} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700" title="Neuer Chat" aria-label="Neuer Chat">
                    <ArrowPathIcon className="w-5 h-5"/>
                </button>
                <button onClick={() => setIsHistoryOpen(true)} className="p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700" title="Verlauf anzeigen" aria-label="Chat Verlauf anzeigen">
                    <ClockCounterClockwiseIcon className="w-5 h-5"/>
                </button>
            </div>
        </div>
        <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4">
             {history.map((msg, index) => (
                <div key={index} className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                    {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary-500" /></div>}
                    <div className={`flex flex-col gap-1 w-full max-w-xs ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`flex flex-col leading-1.5 p-3 border-gray-200 rounded-xl ${msg.role === 'user' ? 'bg-primary-500 text-white rounded-br-none' : 'bg-white dark:bg-gray-700 rounded-bl-none'}`}>
                            {msg.image && <img src={msg.image} alt="Chat attachment" className="rounded-lg mb-2 max-h-48 object-contain"/>}
                            <p className="text-sm font-normal break-words">{msg.text}</p>
                        </div>
                    </div>
                    {msg.role === 'user' && <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold flex-shrink-0">{user.initials}</div>}
                </div>
            ))}
            {isLoading && (
                 <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center flex-shrink-0"><SparklesIcon className="w-5 h-5 text-primary-500" /></div>
                    <div className="flex flex-col gap-1 w-full max-w-xs">
                        <div className="leading-1.5 p-3 rounded-xl bg-white dark:bg-gray-700 rounded-bl-none">
                           <div className="flex space-x-1 justify-center items-center">
                                <div className="h-2 w-2 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                <div className="h-2 w-2 bg-primary-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                <div className="h-2 w-2 bg-primary-500 rounded-full animate-bounce"></div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
             {previewUrl && (
                <div className="mb-2 relative w-24">
                    <img src={previewUrl} alt="Vorschau" className="rounded-lg h-24 w-24 object-cover"/>
                    <button onClick={removeAttachment} className="absolute -top-2 -right-2 bg-gray-700 text-white rounded-full p-0.5"><XIcon className="w-4 h-4"/></button>
                </div>
             )}
            <form onSubmit={handleSubmit} className="flex items-center space-x-2">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden"/>
                <button type="button" onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300" aria-label="Datei anhängen">
                    <PaperClipIcon />
                </button>
                <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={isLimitReached ? "Limit erreicht. Erhöhe in Einstellungen." : "Frage die KI..."}
                    className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm"
                    disabled={isLoading || isLimitReached}
                />
                <button type="submit" className="p-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 transition-colors disabled:bg-primary-300 disabled:cursor-not-allowed" disabled={isLoading || !prompt.trim() || isLimitReached} aria-label="Senden">
                    <PaperAirplaneIcon />
                </button>
            </form>
        </div>
    </div>
    </>
  );
};

export default AiChatbot;
