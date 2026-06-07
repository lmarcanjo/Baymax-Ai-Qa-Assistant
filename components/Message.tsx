import React, { useMemo, useState, useEffect, useRef } from 'react';
import type { Message as MessageType, Attachment, TestCase } from '../types';
import { Sender } from '../types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseTestCases, exportToXlsx, exportToPdf } from '../utils/fileUtils';
import mermaid from 'mermaid';

// Initialize mermaid
mermaid.initialize({
  startOnLoad: true,
  theme: 'default',
  securityLevel: 'loose',
});

function cleanToken(token: string): string {
  const trimmed = token.trim();
  if (!trimmed) return '';
  
  // If it's already a standard quoted string, leave it.
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed;
  }
  
  // Check if it fits the shape pattern: id[text] or id(text) or id{text} or id((text)) etc.
  const shapeMatch = trimmed.match(/^([a-zA-Z0-9_]*)\s*([\[\(\{]+)(.*)([\]\)\}]+)$/);
  if (shapeMatch) {
    const id = shapeMatch[1];
    const openShape = shapeMatch[2];
    let innerText = shapeMatch[3].trim();
    const closeShape = shapeMatch[4];
    
    // Ensure innerText is quoted if it's not already
    if (innerText && !innerText.startsWith('"') && !innerText.endsWith('"')) {
      innerText = `"${innerText.replace(/"/g, '\\"')}"`;
    }
    return `${id}${openShape}${innerText}${closeShape}`;
  }
  
  // If it has spaces or special characters, wrap it in double quotes
  if (/[\(\)\[\]\{\}:\/ ]/.test(trimmed)) {
    return `"${trimmed.replace(/"/g, '\\"')}"`;
  }
  
  return trimmed;
}

function tokenizeMindmapLine(line: string): string[] {
  const trimmed = line.trim();
  if (!trimmed) return [];
  
  const tokens: string[] = [];
  let i = 0;
  const len = trimmed.length;
  
  while (i < len) {
    // Skip spaces
    while (i < len && /\s/.test(trimmed[i])) {
      i++;
    }
    if (i >= len) break;
    
    // Check if it starts with a quote
    if (trimmed[i] === '"') {
      let start = i;
      i++; // skip open quote
      let hasClosed = false;
      while (i < len) {
        if (trimmed[i] === '"' && trimmed[i - 1] !== '\\') {
          hasClosed = true;
          i++;
          break;
        }
        i++;
      }
      let val = trimmed.substring(start, i);
      if (!hasClosed) {
        // Fix unclosed quote
        val += '"';
      }
      tokens.push(val);
      continue;
    }
    
    // Check if shape node: [a-zA-Z0-9_]* followed by [({[
    const shapeRegex = /^([a-zA-Z0-9_]*\s*[\[\(\{]+)/;
    const remaining = trimmed.substring(i);
    const shapeMatch = shapeRegex.exec(remaining);
    if (shapeMatch) {
      let start = i;
      let bracketsCount = 0;
      let inQuotes = false;
      
      while (i < len) {
        const char = trimmed[i];
        if (char === '"' && trimmed[i - 1] !== '\\') {
          inQuotes = !inQuotes;
        } else if (!inQuotes) {
          if (char === '[' || char === '(' || char === '{') {
            bracketsCount++;
          } else if (char === ']' || char === ')' || char === '}') {
            bracketsCount--;
            if (bracketsCount <= 0) {
              i++;
              break;
            }
          }
        }
        i++;
      }
      let val = trimmed.substring(start, i);
      tokens.push(val);
      continue;
    }
    
    // Plain text or unquoted node
    let start = i;
    while (i < len) {
      if (trimmed[i] === '"') {
        break; // stop at a quote
      }
      if (i + 1 < len && trimmed[i] === ' ' && trimmed[i + 1] === ' ') {
        break;
      }
      i++;
    }
    const val = trimmed.substring(start, i).trim();
    if (val) {
      tokens.push(val);
    }
  }
  
  return tokens;
}

const Mermaid: React.FC<{ chart: string }> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>('');

  const cleanChart = useMemo(() => {
    if (!chart) return '';
    
    // Basic cleanup for Mermaid mindmaps
    let lines = chart.split('\n');
    
    // Check if it's a mindmap
    const isMindmap = lines.some(l => l.trim().toLowerCase().startsWith('mindmap'));
    
    if (isMindmap) {
      const newLines: string[] = [];
      
      lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;
        if (trimmed.toLowerCase().startsWith('mindmap')) {
          newLines.push(line);
          return;
        }
        
        const indent = line.match(/^\s*/)?.[0] || '';
        
        const tokens = tokenizeMindmapLine(trimmed);
        if (tokens.length > 0) {
          tokens.forEach((token, idx) => {
            const cleaned = cleanToken(token);
            if (cleaned) {
              const extraIndent = idx > 0 ? '  ' : '';
              newLines.push(`${indent}${extraIndent}${cleaned}`);
            }
          });
          return;
        }
        
        newLines.push(line);
      });
      lines = newLines;
    }
    
    return lines.join('\n');
  }, [chart]);

  useEffect(() => {
    const renderMermaid = async () => {
      if (containerRef.current && cleanChart) {
        try {
          const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
          // Clear previous content
          if (containerRef.current) containerRef.current.innerHTML = '';
          const { svg: renderedSvg } = await mermaid.render(id, cleanChart);
          setSvg(renderedSvg);
        } catch (error) {
          console.error('Mermaid rendering failed:', error);
          setSvg('<p class="text-red-500 p-4 text-xs">Erro ao renderizar o mapa mental. Tente pedir para simplificar o diagrama.</p>');
        }
      }
    };
    renderMermaid();
  }, [cleanChart]);

  return (
    <div 
      ref={containerRef} 
      className="mermaid-container flex justify-center w-full overflow-x-auto"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
};

interface MessageProps {
  message: MessageType;
  isLoading: boolean;
  onAttachmentPreview: (attachment: Attachment) => void;
}

const BaymaxAvatar: React.FC = () => (
  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center border-2 border-gray-300 flex-shrink-0 shadow-sm overflow-hidden">
    <div className="w-8 h-0.5 bg-gray-800 relative">
      <div className="absolute -left-0.5 -top-0.5 w-1.5 h-1.5 bg-gray-800 rounded-full"></div>
      <div className="absolute -right-0.5 -top-0.5 w-1.5 h-1.5 bg-gray-800 rounded-full"></div>
    </div>
  </div>
);

const UserAvatar: React.FC = () => (
  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600 text-xl border-2 border-gray-300 flex-shrink-0">
    U
  </div>
);

const LoadingIndicator: React.FC = () => (
  <div className="flex items-center space-x-1">
    <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
    <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
    <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
  </div>
);

const AttachmentPreview: React.FC<{ attachment: Attachment, onPreview: () => void }> = ({ attachment, onPreview }) => {
  const isImage = attachment.type.startsWith('image/');
  
  const content = isImage ? (
    <img
      src={attachment.previewUrl}
      alt={attachment.name}
      className="max-w-full max-h-48 rounded-md object-contain"
    />
  ) : (
    <div className="w-full h-full bg-gray-800 rounded-md flex flex-col items-center justify-center p-2 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <span className="text-xs text-gray-300 mt-1 break-all">{attachment.name}</span>
    </div>
  );

  return (
    <button onClick={onPreview} className="w-full h-full focus:outline-none focus:ring-2 focus:ring-red-500 rounded-lg">
      {content}
    </button>
  );
};

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const CopyIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const MessageActions: React.FC<{ messageText: string; testCases: TestCase[]; isBaymax: boolean }> = ({ messageText, testCases, isBaymax }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(messageText).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            });
        }
    };

    return (
        <div className={`border-t ${isBaymax ? 'border-gray-100' : 'border-red-500/30'} px-4 py-2 flex items-center flex-wrap gap-3`}>
            <button
                onClick={handleCopy}
                className={`flex items-center justify-center px-3 py-1.5 ${isBaymax ? 'bg-gray-50 hover:bg-gray-100 text-gray-600' : 'bg-red-700 hover:bg-red-800 text-white'} text-xs font-bold rounded-md transition-all duration-200 border ${isBaymax ? 'border-gray-200' : 'border-red-500/50'}`}
                aria-label="Copy message text"
            >
                {isCopied ? (
                    <>
                        <CheckIcon />
                        Copiado!
                    </>
                ) : (
                    <>
                        <CopyIcon />
                        Copiar
                    </>
                )}
            </button>
            
            {testCases.length > 0 && isBaymax && (
                <>
                    <div className={`h-4 w-px ${isBaymax ? 'bg-gray-200' : 'bg-red-400/50'}`}></div>
                    <button
                        onClick={() => exportToXlsx(testCases)}
                        className="flex items-center justify-center px-3 py-1.5 bg-gray-50 hover:bg-green-600 hover:text-white text-gray-600 text-xs font-bold rounded-md transition-colors duration-200 border border-gray-200 hover:border-green-600"
                        aria-label="Export test cases to XLSX"
                    >
                        <DownloadIcon />
                        XLSX
                    </button>
                    <button
                        onClick={() => exportToPdf(testCases)}
                        className="flex items-center justify-center px-3 py-1.5 bg-gray-50 hover:bg-red-600 hover:text-white text-gray-600 text-xs font-bold rounded-md transition-colors duration-200 border border-gray-200 hover:border-red-600"
                        aria-label="Export test cases to PDF"
                    >
                        <DownloadIcon />
                        PDF
                    </button>
                </>
            )}
        </div>
    );
};


export const Message: React.FC<MessageProps> = ({ message, isLoading, onAttachmentPreview }) => {
  const isBaymax = message.sender === Sender.Baymax;

  const testCases = useMemo(() => {
    if (isBaymax && message.text.includes('**Objetivo do teste:**')) {
      try {
        return parseTestCases(message.text);
      } catch (error) {
        console.error("Failed to parse test cases:", error);
        return [];
      }
    }
    return [];
  }, [message.text, isBaymax]);

  return (
    <div className={`flex items-start gap-4 ${!isBaymax && 'justify-end'}`}>
      {isBaymax && <BaymaxAvatar />}
      <div className={`max-w-xl w-full flex flex-col ${isBaymax ? 'items-start' : 'items-end'}`}>
        <div className={`rounded-2xl shadow-md w-fit ${
            isBaymax
              ? 'bg-white rounded-tl-none border border-gray-200'
              : 'bg-red-600 rounded-br-none text-white'
          }`}
        >
          <div className="p-4">
            {isLoading && !message.text && (!message.attachments || message.attachments.length === 0) ? (
              <LoadingIndicator />
            ) : (
              <div className={`prose prose-sm max-w-none prose-p:my-2 ${
                isBaymax 
                  ? 'prose-slate' 
                  : 'prose-invert'
              } prose-pre:bg-gray-900/70 prose-pre:p-3 prose-pre:rounded-lg`}>
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ node, inline, className, children, ...props }: any) {
                      const match = /language-(\w+)/.exec(className || '');
                      if (!inline && match && match[1] === 'mermaid') {
                        return (
                          <div className="bg-white p-4 rounded-lg my-4 overflow-x-auto">
                            <Mermaid chart={String(children).replace(/\n$/, '')} />
                          </div>
                        );
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                  }}
                >
                  {message.text}
                </ReactMarkdown>
              </div>
            )}
          </div>
          {message.text && !isLoading && (
             <MessageActions messageText={message.text} testCases={testCases} isBaymax={isBaymax} />
          )}
        </div>
         {message.attachments && message.attachments.length > 0 && (
            <div className="mt-2 w-full">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {message.attachments.map((att, index) => (
                        <div key={index} className="p-1 bg-gray-700/50 rounded-lg border border-gray-600">
                           <AttachmentPreview attachment={att} onPreview={() => onAttachmentPreview(att)} />
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
      {!isBaymax && <UserAvatar />}
    </div>
  );
};