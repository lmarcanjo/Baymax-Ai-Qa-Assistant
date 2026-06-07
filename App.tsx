
import React, { useState, useCallback, useEffect } from 'react';
import type { Chat, Content, Part } from '@google/genai';
import { Header } from './components/Header';
import { ChatWindow } from './components/ChatWindow';
import { MessageInput } from './components/MessageInput';
import { Modal } from './components/Modal';
import type { Message, Attachment } from './types';
import { Sender } from './types';
import { initializeChat, sendMessageStream } from './services/geminiService';
import { fileToDataUrl } from './utils/fileUtils';

const CHAT_HISTORY_KEY = 'baymax-chat-history';
const MEMORY_KEY = 'baymax-knowledge-memory';

const messagesToHistory = (messages: Message[]): Content[] => {
  return messages
    .filter(msg => (msg.sender === Sender.User && (msg.text || msg.attachments?.length)) || (msg.sender === Sender.Baymax && msg.text))
    .map(message => {
      const role = message.sender === Sender.User ? 'user' : 'model';
      const parts: Part[] = [];

      if (message.text) {
        parts.push({ text: message.text });
      }

      if (role === 'user' && message.attachments) {
        for (const attachment of message.attachments) {
          // Only persist image types that Gemini can understand in history
          if (/^image\/(jpeg|png|webp)$/.test(attachment.type)) {
            parts.push({
              inlineData: {
                mimeType: attachment.type,
                data: attachment.previewUrl.split(',')[1],
              }
            });
          }
        }
      }

      return { role, parts };
    });
};


export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState<{ url: string; type: string; name: string } | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [memory, setMemory] = useState<string>('');

  useEffect(() => {
    const loadData = () => {
      try {
        const savedMemory = localStorage.getItem(MEMORY_KEY) || '';
        setMemory(savedMemory);

        const savedMessagesRaw = localStorage.getItem(CHAT_HISTORY_KEY);
        if (savedMessagesRaw) {
          const savedMessages: Message[] = JSON.parse(savedMessagesRaw);
          if (savedMessages.length > 0) {
            setMessages(savedMessages);
            const history = messagesToHistory(savedMessages);
            setChat(initializeChat(history, savedMemory));
          } else {
            setChat(initializeChat([], savedMemory));
          }
        } else {
          setChat(initializeChat([], savedMemory));
        }
      } catch (error) {
        console.error("Failed to load or initialize chat:", error);
        setChat(initializeChat());
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    if (!chat) return;
    if (messages.length === 0) return;

    try {
      const messagesToSave = messages.filter(msg => !(msg.sender === Sender.Baymax && !msg.text && !msg.attachments));
      const serializableMessages = messagesToSave.map(msg => {
        if (!msg.attachments) return msg;
        const sanitizedAttachments = msg.attachments.map(({ file, ...rest }) => rest);
        return { ...msg, attachments: sanitizedAttachments };
      });
      localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(serializableMessages));
    } catch (error) {
      console.error("Failed to save chat history:", error);
    }
  }, [messages, chat]);

  // Logic to update memory based on conversation
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    // Only update memory if:
    // 1. There are messages
    // 2. It's been a few messages (multiple of 6)
    // 3. The last message is from Baymax and is NOT a placeholder (has text)
    // 4. We are NOT currently loading a response
    if (messages.length > 0 && messages.length % 6 === 0 && lastMessage?.sender === Sender.Baymax && lastMessage.text && !isLoading) {
       const updateMemory = async () => {
          if (!chat) return;
          try {
            // Use a fresh chat for memory extraction to avoid polluting main history
            const memoryChat = initializeChat(messagesToHistory(messages), memory);
            
            // Simple retry for memory update
            const getMemoryResponse = async (retries = 2): Promise<any> => {
              try {
                const memoryPrompt = `
Analise o histórico desta conversa e atualize sua base de conhecimento de longo prazo.
Extraia APENAS informações técnicas e de contexto persistentes que serão úteis para futuras tarefas de Qualidade (QA) e Engenharia.
Ignore saudações, conversas casuais e detalhes de tarefas já concluídas.

Foque em extrair e manter:
1. Stack Tecnológico (linguagens, frameworks, bibliotecas).
2. Padrões de Qualidade e Testes (ferramentas de automação, convenções de código, tipos de teste).
3. Regras de Negócio, Arquitetura do projeto atual e Casos de Uso principais.
4. Preferências específicas do usuário sobre como deseja receber as respostas (ex: formato de saída, nível de detalhe).

Se a memória atual já contiver informações, mescle os novos fatos com os antigos, mantendo os mais relevantes e descartando os obsoletos.
Responda APENAS com uma lista de tópicos (bullet points) concisa e direta. Não inclua introduções, saudações ou conclusões.

Memória atual:
${memory || "Nenhuma memória registrada ainda."}
`;
                return await memoryChat.sendMessage({ 
                  message: memoryPrompt 
                });
              } catch (err: any) {
                if ((err?.message?.includes('429') || JSON.stringify(err).includes('429')) && retries > 0) {
                  await new Promise(resolve => setTimeout(resolve, 2000));
                  return getMemoryResponse(retries - 1);
                }
                throw err;
              }
            };

            const response = await getMemoryResponse();
            const newMemory = response.text || '';
            if (newMemory && newMemory !== memory) {
              setMemory(newMemory);
              localStorage.setItem(MEMORY_KEY, newMemory);
            }
          } catch (e: any) {
            if (!e) return;
            const errorStr = JSON.stringify(e);
            const isQuotaError = 
              e?.message?.includes('429') || 
              errorStr.includes('429') || 
              e?.message?.includes('RESOURCE_EXHAUSTED') ||
              errorStr.includes('RESOURCE_EXHAUSTED');
            
            if (!isQuotaError) {
              console.error("Failed to update memory:", e);
            }
          }
       };
       updateMemory();
    }
  }, [messages.length, isLoading]);


  const handleSendMessage = useCallback(async (text: string, files?: File[]) => {
    if ((!text.trim() && (!files || files.length === 0)) || !chat) return;

    const attachments: Attachment[] = files
      ? await Promise.all(
          files.map(async file => ({
            file,
            previewUrl: await fileToDataUrl(file),
            name: file.name,
            type: file.type,
          }))
        )
      : [];

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: Sender.User,
      attachments,
    };

    const baymaxPlaceholderId = (Date.now() + 1).toString();
    const baymaxPlaceholder: Message = {
      id: baymaxPlaceholderId,
      text: '',
      sender: Sender.Baymax,
    };

    setMessages(prevMessages => [...prevMessages, userMessage, baymaxPlaceholder]);
    setIsLoading(true);

    try {
      const stream = sendMessageStream(chat, text, files);
      let fullResponse = '';
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prevMessages =>
          prevMessages.map(msg =>
            msg.id === baymaxPlaceholderId
              ? { ...msg, text: fullResponse }
              : msg
          )
        );
      }
    } catch (error: any) {
      console.error('Error sending message:', error);
      if (!error) {
        setMessages(prevMessages =>
          prevMessages.map(msg =>
            msg.id === baymaxPlaceholderId
              ? { ...msg, text: 'Sinto muito, tive um problema desconhecido.' }
              : msg
          )
        );
        return;
      }
      
      const errorStr = JSON.stringify(error);
      const errorMessage = error?.message || String(error);
      
      const isQuotaExceeded = 
        errorMessage.includes('429') || 
        errorMessage.includes('RESOURCE_EXHAUSTED') || 
        errorMessage.includes('quota') ||
        errorStr.includes('429') ||
        errorStr.includes('RESOURCE_EXHAUSTED');
      
      setMessages(prevMessages =>
        prevMessages.map(msg =>
          msg.id === baymaxPlaceholderId
            ? { 
                ...msg, 
                text: isQuotaExceeded 
                  ? 'Sinto muito, mas atingimos o limite de uso da API (Cota Excedida). Por favor, aguarde um momento ou tente novamente mais tarde. Estou satisfeito com o meu cuidado, mas preciso de um descanso.' 
                  : 'Sinto muito, tive um problema de conexão. Estou satisfeito com o meu cuidado, mas preciso de um momento para me reconectar.' 
              }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [chat]);

  const handlePreviewAttachment = (attachment: Attachment) => {
    setPreviewFile({
      url: attachment.previewUrl,
      type: attachment.type,
      name: attachment.name
    });
  };
  
  const handlePreviewFile = (file: File) => {
     setPreviewFile({
      url: URL.createObjectURL(file),
      type: file.type,
      name: file.name
    });
  }

  const handleClearChat = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(CHAT_HISTORY_KEY);
    setChat(initializeChat([], memory));
  }, [memory]);

  const handleExportChat = useCallback(() => {
    if (messages.length === 0) return;
    
    const chatText = messages.map(msg => {
      const senderName = msg.sender === Sender.User ? 'Usuário' : 'Baymax';
      return `[${senderName}]: ${msg.text}`;
    }).join('\n\n');
    
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conversa-baymax-${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [messages]);

  const handleBackToStart = useCallback(() => {
    setMessages([]);
    localStorage.removeItem(CHAT_HISTORY_KEY);
    setChat(initializeChat([], memory));
  }, [memory]);

  const isAppLoading = !chat;

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-100 via-red-50/30 to-gray-200 text-gray-800">
      <Header 
        onBack={handleBackToStart}
        onClear={handleClearChat}
        onExport={handleExportChat}
        showActions={messages.length > 0}
      />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {memory && (
          <div className="absolute top-2 right-2 z-10 max-w-xs bg-white/80 backdrop-blur-md p-2 rounded-lg shadow-sm border border-gray-200 text-[10px] text-gray-500 overflow-hidden max-h-24 hover:max-h-none transition-all duration-300 cursor-help">
            <div className="font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Memória de Conhecimento
            </div>
            <div className="whitespace-pre-wrap">{memory}</div>
          </div>
        )}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          showFunctionalityCards={messages.length === 0}
          onCardClick={(text) => !isAppLoading && handleSendMessage(text)}
          onAttachmentPreview={handlePreviewAttachment}
        />
      </div>
      <MessageInput 
        onSendMessage={handleSendMessage} 
        isLoading={isLoading || isAppLoading} 
        onAttachmentPreview={handlePreviewFile}
      />
      {previewFile && (
        <Modal
          isOpen={!!previewFile}
          onClose={() => setPreviewFile(null)}
          fileUrl={previewFile.url}
          fileType={previewFile.type}
          fileName={previewFile.name}
        />
      )}
    </div>
  );
}
