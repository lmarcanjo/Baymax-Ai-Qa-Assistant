import React from 'react';

interface FunctionalityCardsProps {
  onCardClick: (prompt: string) => void;
}

const functionalities = [
  {
    title: 'Mapa Mental de QA',
    description: 'Gere um mapa mental estratégico para testar uma nova funcionalidade.',
    prompt: 'Preciso que você crie um mapa mental de nível QA Sênior para a seguinte funcionalidade: ',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'Criar Tarefa',
    description: 'Transforme uma ideia em uma User Story completa com Critérios de Aceite.',
    prompt: 'Preciso de ajuda para criar uma nova tarefa de desenvolvimento.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>
    ),
  },
  {
    title: 'Gerar Casos de Teste',
    description: 'Crie casos de teste detalhados com pré-condições e resultados esperados.',
    prompt: 'Preciso gerar casos de teste para uma funcionalidade.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: 'Automatizar Teste',
    description: 'Gere um script de automação para um caso de teste (Cypress, Playwright, etc.).',
    prompt: 'Preciso de um script de automação para um caso de teste.',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
  },
  {
    title: 'Reportar um Bug',
    description: 'Estruture um relatório de bug claro e completo para facilitar a correção.',
    prompt: 'Encontrei um bug. Me ajude a reportá-lo corretamente.',
    icon: (
       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    ),
  },
  {
    title: 'Relatório de Sprint',
    description: 'Compile os resultados da Sprint em um relatório de qualidade consolidado.',
    prompt: 'Preciso criar o relatório final de qualidade desta Sprint.',
    icon: (
       <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
];

// FIX: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const Card: React.FC<{ title: string; description: string; icon: React.ReactElement; onClick: () => void; }> = ({ title, description, icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="bg-white/80 border border-red-200 rounded-xl p-4 text-left flex flex-col items-start space-y-3 hover:bg-red-50 hover:border-red-500/70 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-red-500 shadow-sm"
    >
      <div className="bg-red-100 p-3 rounded-lg text-red-600">
        {icon}
      </div>
      <h3 className="font-bold text-gray-800 text-md">{title}</h3>
      <p className="text-sm text-gray-600 flex-1">{description}</p>
    </button>
  );
};

export const FunctionalityCards: React.FC<FunctionalityCardsProps> = ({ onCardClick }) => {
  return (
    <div className="max-w-4xl mx-auto py-4 animate-fade-in-up">
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.5s ease-out forwards;
        }
      `}</style>
      <h2 className="text-center text-gray-500 mb-6 text-lg font-medium tracking-wide italic">"Olá, eu sou o Baymax, seu assistente pessoal de cuidados com a qualidade."</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {functionalities.map(func => (
          <Card
            key={func.title}
            title={func.title}
            description={func.description}
            icon={func.icon}
            onClick={() => onCardClick(func.prompt)}
          />
        ))}
      </div>
    </div>
  );
};