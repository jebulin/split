import React, { useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { ReceiptData, ChatMessage } from './types';
import { parseReceiptImage, processChatCommand, fileToGenerativePart } from './services/geminiService';
import { ReceiptView } from './components/ReceiptView';
import { ChatInterface } from './components/ChatInterface';
import { Summary } from './components/Summary';

const App: React.FC = () => {
  const [receipt, setReceipt] = useState<ReceiptData | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: 'Hello! Upload a receipt image to get started. I can split bills, assign items, and calculate shares for you.',
      timestamp: new Date(),
    }
  ]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Initial dummy state or null
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setChatMessages(prev => [
      ...prev,
      { id: Date.now().toString(), role: 'user', text: `Uploaded ${file.name}`, timestamp: new Date() },
      { id: (Date.now() + 1).toString(), role: 'model', text: 'Analyzing receipt... please wait.', timestamp: new Date() }
    ]);

    try {
      const base64 = await fileToGenerativePart(file);
      const data = await parseReceiptImage(base64, file.type);
      setReceipt(data);
      setChatMessages(prev => [
        ...prev,
        { 
          id: Date.now().toString(), 
          role: 'model', 
          text: `I've successfully parsed the receipt! Found ${data.items.length} items totaling ${data.currency}${data.total}. You can now tell me who had what.`, 
          timestamp: new Date() 
        }
      ]);
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [
        ...prev,
        { 
          id: Date.now().toString(), 
          role: 'model', 
          text: 'Sorry, I had trouble parsing that receipt. Please try ensuring the image is clear and trying again.', 
          timestamp: new Date() 
        }
      ]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    if (!receipt) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date(),
    };

    setChatMessages(prev => [...prev, newMessage]);
    setIsProcessing(true);

    try {
      const { responseText, updatedReceiptItems } = await processChatCommand(receipt, text);
      
      // Update receipt with new assignments
      setReceipt(prev => prev ? { ...prev, items: updatedReceiptItems } : null);
      
      setChatMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          text: responseText,
          timestamp: new Date(),
        }
      ]);
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          text: "I'm having trouble connecting to the brain. Please try again.",
          timestamp: new Date(),
        }
      ]);
    } finally {
      setIsProcessing(false);
    }
  }, [receipt]);

  return (
    <div className="flex flex-col md:flex-row h-screen bg-slate-100">
      {/* Left Pane: Receipt & Summary */}
      <div className="flex-1 flex flex-col min-w-0 md:border-r border-slate-200 bg-white relative">
        <header className="p-4 border-b border-slate-200 bg-white flex justify-between items-center shadow-sm z-20">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 36v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">SplitSmart</h1>
          </div>
          <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span>{receipt ? 'Replace Receipt' : 'Upload Receipt'}</span>
            <input 
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={handleFileUpload}
            />
          </label>
        </header>
        
        <div className="flex-1 overflow-hidden relative">
          <ReceiptView 
            items={receipt?.items || []} 
            currency={receipt?.currency || '$'} 
            loading={isUploading}
          />
        </div>

        {/* Floating/Fixed Summary at bottom of Left Pane */}
        {receipt && (
          <div className="absolute bottom-0 left-0 right-0 z-30">
            <Summary receipt={receipt} />
          </div>
        )}
      </div>

      {/* Right Pane: Chat */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 md:max-w-md lg:max-w-lg shadow-xl z-10">
        <header className="p-4 bg-white border-b border-slate-200 md:hidden shadow-sm">
          <h2 className="font-bold text-slate-800">Chat Assistant</h2>
        </header>
        <ChatInterface 
          messages={chatMessages} 
          onSendMessage={handleSendMessage}
          isProcessing={isProcessing}
          disabled={!receipt || isUploading}
        />
      </div>
    </div>
  );
};

export default App;
