
import React, { useEffect, useRef } from 'react';
import type { Message as MessageType, Attachment } from '../types';
import { Message } from './Message';
import { FunctionalityCards } from './FunctionalityCards';

interface ChatWindowProps {
  messages: MessageType[];
  isLoading: boolean;
  showFunctionalityCards: boolean;
  onCardClick: (text: string) => void;
  onAttachmentPreview: (attachment: Attachment) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, showFunctionalityCards, onCardClick, onAttachmentPreview }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, showFunctionalityCards]);

  return (
    <main className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
      {messages.map((msg, index) => (
        <Message 
          key={msg.id} 
          message={msg} 
          isLoading={isLoading && index === messages.length - 1} 
          onAttachmentPreview={onAttachmentPreview}
        />
      ))}
      {showFunctionalityCards && <FunctionalityCards onCardClick={onCardClick} />}
      <div ref={endOfMessagesRef} />
    </main>
  );
};
