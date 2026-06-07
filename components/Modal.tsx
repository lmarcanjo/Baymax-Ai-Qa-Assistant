import React, { useEffect, useState } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string;
  fileType: string;
  fileName: string;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, fileUrl, fileType, fileName }) => {
  const [textContent, setTextContent] = useState<string | null>(null);

  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);

    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);

  const isImage = fileType.startsWith('image/');
  const isPdf = fileType === 'application/pdf';
  const isText = fileType.startsWith('text/');

  useEffect(() => {
    if (isText && isOpen) {
      setTextContent(null); // Reset on open
      fetch(fileUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.text();
        })
        .then(setTextContent)
        .catch(() => setTextContent('Erro ao carregar o conteúdo do arquivo.'));
    }
  }, [fileUrl, isText, isOpen]);


  if (!isOpen) return null;

  let content;

  if (isImage) {
    content = (
      <img src={fileUrl} alt={`Preview of ${fileName}`} className="max-w-full max-h-full object-contain" />
    );
  } else if (isPdf) {
    content = (
      <embed src={fileUrl} type="application/pdf" className="w-full h-full" />
    );
  } else if (isText) {
      content = (
        <div className="w-full h-full bg-gray-800 rounded p-1">
            <pre className="whitespace-pre-wrap text-gray-300 p-4 text-sm w-full h-full overflow-auto">{textContent ?? 'Carregando...'}</pre>
        </div>
      );
  } else {
    content = (
      <div className="bg-gray-800 p-8 rounded-lg text-center">
        <h3 className="text-xl font-bold mb-4">Pré-visualização não disponível</h3>
        <p className="text-gray-400">Não é possível exibir uma pré-visualização para este tipo de arquivo: {fileType}</p>
        <a href={fileUrl} download={fileName} className="mt-6 inline-block bg-red-600 text-white font-bold py-2 px-4 rounded hover:bg-red-700">
          Baixar {fileName}
        </a>
      </div>
    );
  }

  return (
    <div 
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={onClose}
    >
      <div 
        className="relative bg-gray-900 w-full h-full max-w-6xl max-h-[90vh] rounded-lg shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between p-3 border-b border-gray-700 flex-shrink-0">
            <h2 className="text-lg font-semibold text-gray-200 truncate pr-4">{fileName}</h2>
            <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Close preview"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </header>
        <div className="flex-1 p-2 overflow-auto">
           {content}
        </div>
      </div>
    </div>
  );
};