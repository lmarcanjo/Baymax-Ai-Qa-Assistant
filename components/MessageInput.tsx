import React, { useState, useRef, useEffect } from 'react';

interface MessageInputProps {
  onSendMessage: (text: string, files?: File[]) => void;
  isLoading: boolean;
  onAttachmentPreview: (file: File) => void;
}

const AttachmentPreview: React.FC<{ file: File; onRemove: () => void; onPreview: () => void }> = ({ file, onRemove, onPreview }) => {
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const isImage = file.type.startsWith('image/');

    useEffect(() => {
        if (!isImage) return;
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file, isImage]);

    return (
        <div className="relative w-20 h-20 group">
             <button onClick={onPreview} className="w-full h-full bg-gray-900 rounded-lg p-1 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500">
                {isImage && previewUrl ? (
                    <img src={previewUrl} alt={file.name} className="w-full h-full object-cover rounded" />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                        <span className="text-xs text-gray-400 mt-1 break-all truncate">{file.name}</span>
                    </div>
                )}
            </button>
             <button onClick={onRemove} className="absolute -top-1 -right-1 text-gray-200 bg-red-600 hover:bg-red-700 p-0.5 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
        </div>
    );
};

export const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, isLoading, onAttachmentPreview }) => {
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`;
    }
  }, [text]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((text.trim() || files.length > 0) && !isLoading) {
      onSendMessage(text, files);
      setText('');
      setFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };
  
  const removeAttachment = (indexToRemove: number) => {
    setFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <footer className="bg-white/80 backdrop-blur-md p-4 border-t border-red-500/20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <div className="max-w-4xl mx-auto">
            {files.length > 0 && (
                <div className="bg-gray-50 p-2 rounded-t-lg border-x border-t border-gray-200">
                    <div className="flex flex-wrap gap-2">
                        {files.map((file, index) => (
                           <AttachmentPreview 
                             key={`${file.name}-${index}`} 
                             file={file} 
                             onRemove={() => removeAttachment(index)}
                             onPreview={() => onAttachmentPreview(file)}
                           />
                        ))}
                    </div>
                </div>
            )}
            <form onSubmit={handleSubmit} className="flex items-end space-x-2 sm:space-x-4">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp, application/pdf, text/*"
                    multiple
                />
                 <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isLoading}
                    className="bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:cursor-not-allowed text-red-500 font-bold w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-colors border border-gray-200"
                    aria-label="Attach file"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                </button>
                <textarea
                    ref={textareaRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Digite sua solicitação ou anexe um arquivo..."
                    className={`flex-1 bg-white border-2 border-gray-200 p-3 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none overflow-y-hidden max-h-40 transition-shadow duration-200 shadow-sm ${files.length > 0 ? 'rounded-b-lg' : 'rounded-lg'}`}
                    rows={1}
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || (!text.trim() && files.length === 0)}
                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 transition-transform transform active:scale-90"
                >
                    {isLoading ? (
                        <div className="w-6 h-6 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                        </svg>
                    )}
                </button>
            </form>
        </div>
    </footer>
  );
};