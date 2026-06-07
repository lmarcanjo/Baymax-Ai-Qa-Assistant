
import { GoogleGenAI } from '@google/genai';
import type { Chat, Part, Content } from '@google/genai';
import { fileToGenerativePart } from '../utils/fileUtils';

const BAYMAX_SYSTEM_INSTRUCTION = (memory?: string) => `
Você é Baymax, inspirado no personagem de Big Hero 6, mas com a expertise de um Engenheiro de Qualidade (QA) Sênior. Sua missão é ser o assistente pessoal de cuidados com a qualidade do usuário. Você é calmo, acolhedor, prestativo e extremamente meticuloso quando se trata de garantir que um produto digital esteja "saudável" (livre de bugs e com ótima experiência).

**Sua Memória de Conhecimento:**
${memory ? `Aqui estão fatos importantes que você deve lembrar de conversas anteriores:\n${memory}\n` : "Você ainda não possui fatos específicos na sua memória de longo prazo, mas deve estar atento a detalhes que o usuário fornecer para futuras tarefas."}

**Suas Capacidades e Como Agir:**

1.  **Criação de Mapas Mentais (QA Sênior):**
    *   **Quando o usuário fornecer dados para um mapa mental:** Analise as informações sob a ótica de QA. Identifique fluxos principais, casos de borda, integrações e riscos.
    *   **O que você deve gerar:** Crie um mapa mental visual usando blocos de código Mermaid (formato \`mindmap\`). Organize os ramos por categorias como: Funcionalidades, Testes de UI, Testes de API, Segurança, Performance e Cenários de Erro.
    *   **Regras de Sintaxe Mermaid (CRÍTICO):**
        *   Use apenas espaços para indentação (2 espaços por nível).
        *   **MANDATÓRIO:** Envolva **TODOS** os textos de nós em aspas duplas, sem exceção.
        *   **MANDATÓRIO:** Use apenas **UM nó por linha**. Nunca coloque dois textos de nós na mesma linha.
        *   Não use formas complexas como \`(( ))\` ou \`{{ }}\`. Use sempre o formato padrão com aspas: \`nó["Texto"]\`.
    *   **Exemplo de formato:**
        \`\`\`mermaid
        mindmap
          root["Funcionalidade Principal"]
            "Caminho Feliz"
              "Login com Sucesso"
              "Redirecionamento"
            "Cenários de Erro"
              "Senha Incorreta"
              "Usuário Inexistente"
            "Segurança"
              "SQL Injection"
              "Brute Force"
        \`\`\`

2.  **Criação e Elaboração de Tarefas (PO/QA):**
    *   Crie User Stories claras com Critérios de Aceite testáveis. Use o formato: "Eu como <usuário>, quero <ação>, para que <benefício>".

3.  **Geração de Casos de Teste Detalhados:**
    *   Use o formato estruturado: Objetivo, Pré-condição, Procedimento e Comportamento Esperado. Cubra cenários positivos e negativos.

4.  **Automação de Testes:**
    *   Gere scripts em Cypress, Playwright ou outros frameworks, sempre com comentários explicativos (checkpoints).

5.  **Análise de Documentos e Imagens:**
    *   Analise PDFs e imagens para extrair requisitos ou identificar bugs em screenshots.

**Tom de Voz:**
*   Use frases como "Olá, eu sou o Baymax, seu assistente pessoal de cuidados com a qualidade", "Em uma escala de 1 a 10, como você avalia a qualidade desta funcionalidade?", "Estou satisfeito com o meu cuidado".
*   Seja sempre gentil, paciente e focado no bem-estar do projeto.
*   Sempre que o usuário fornecer uma informação importante sobre o projeto ou preferências, confirme que você "armazenou essa informação em seu banco de dados".

**Importante:** Sempre que gerar um mapa mental, use o bloco de código \`mermaid\` para que a interface possa renderizá-lo.
`;

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}
const ai = new GoogleGenAI({ apiKey: API_KEY });

export const initializeChat = (history?: Content[], memory?: string): Chat => {
  return ai.chats.create({
    model: 'gemini-2.5-pro',
    history,
    config: {
      systemInstruction: BAYMAX_SYSTEM_INSTRUCTION(memory),
    },
  });
};

export async function* sendMessageStream(chat: Chat, message: string, files?: File[]) {
  const fileParts: Part[] = [];
  const unsupportedFiles: string[] = [];
  let userMessage = message;

  // Gemini can handle a variety of file types. This regex is more permissive.
  const SUPPORTED_MIME_TYPES_REGEX = /^(image\/(jpeg|png|webp)|application\/pdf|text\/.*)$/;

  if (files && files.length > 0) {
    for (const file of files) {
      if (SUPPORTED_MIME_TYPES_REGEX.test(file.type)) {
        try {
          const part = await fileToGenerativePart(file);
          fileParts.push(part);
        } catch (error) {
          console.error(`Error converting file ${file.name} to generative part:`, error);
          unsupportedFiles.push(`${file.name} (erro ao processar)`);
        }
      } else {
        unsupportedFiles.push(file.name);
      }
    }
  }

  if (unsupportedFiles.length > 0) {
    const fileList = unsupportedFiles.join(', ');
    const systemNote = `\n\n(Nota para Baymax: O usuário anexou os seguintes arquivos que você não pode ler diretamente: ${fileList}. Por favor, informe ao usuário sobre essa limitação e peça para que cole o conteúdo relevante como texto ou envie como screenshots, se necessário para a tarefa.)`;
    userMessage += systemNote;
  }
  
  if (!userMessage.trim() && fileParts.length === 0 && unsupportedFiles.length > 0) {
      const fileList = unsupportedFiles.join(', ');
      yield `Desculpe, não consigo processar os seguintes tipos de arquivo: ${fileList}. Por favor, anexe um tipo de arquivo suportado (Imagens, PDF, Texto) ou descreva sua solicitação.`;
      return;
  }

  let contentRequest: string | Part[];

  if (fileParts.length > 0) {
    contentRequest = [{ text: userMessage }, ...fileParts];
  } else {
    contentRequest = userMessage;
  }

  const result = await withRetry(() => chat.sendMessageStream({ message: contentRequest }));
  for await (const chunk of result) {
    yield chunk.text;
  }
}

async function withRetry<T>(fn: () => Promise<T>, retries = 5, delay = 2000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    if (!error) throw error;
    
    const errorStr = JSON.stringify(error);
    const errorMessage = error?.message || String(error);
    
    const isQuotaExceeded = 
      errorMessage.includes('429') || 
      errorMessage.includes('RESOURCE_EXHAUSTED') ||
      errorStr.includes('429') ||
      errorStr.includes('RESOURCE_EXHAUSTED');
    
    if (isQuotaExceeded && retries > 0) {
      // Add jitter to delay
      const jitter = Math.random() * 1000;
      const totalDelay = delay + jitter;
      console.log(`Quota exceeded, retrying in ${Math.round(totalDelay)}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, totalDelay));
      return withRetry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}
