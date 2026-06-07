# 🩺 Baymax AI QA Assistant

> **"Olá, eu sou o Baymax, seu assistente pessoal de cuidados com a qualidade do software."**

O **Baymax AI QA Assistant** é um assistente inteligente e interativo projetado especificamente para atuar como um **Engenheiro de Garantia de Qualidade (QA) Sênior**. Combinando a empatia e o tom sistemático do personagem Baymax (de *Big Hero 6*) com a precisão analítica de um especialista técnico de Software Quality Assurance, esta plataforma foca em transformar requisitos abstratos em soluções de teste estruturadas e visualizações ricas.

Idealizado para processos ágeis de desenvolvimento de software modernas, o assistente foi projetado de ponta a ponta com **React 18+**, **TypeScript**, **Tailwind CSS** e **Gemini 2.5 Pro API**, criando uma experiência fluida, reativa e de alta utilidade técnica.

---

## 🛠️ Tecnologias Principais (Tech Stack)

*   **Frontend**: React (SPA com TypeScript)
*   **Estilização**: Tailwind CSS (UI reativa, limpa e moderna com componentes estilizados sob medida)
*   **Modelos de Inteligência Artificial**: Google Gemini 2.5 Pro (Multimodal: Compreensão avançada de texto, PDFs e imagens anexadas como screenshots de bugs)
*   **Renderização Gráfica**: Mermaid.js (visualização de mapas mentais dinâmicos no fluxo do chat)
*   **Persistência**: LocalStorage (armazenamento persistente de histórico de conversação e base de dados cognitiva de aprendizado contínuo)
*   **Exportação de Dados**: SheetJS (XLSX) e jsPDF + jsPDF-AutoTable (PDF) para compartilhamento instantâneo de cenários com o time de desenvolvimento.

---

## 🚀 Funcionalidades de Destaque (Diferenciais para Recrutadores)

### 🧠 1. Aprendizado de Longo Prazo e Base de Conhecimento
O assistente conta com um módulo inteligente de **banco de dados cognitivo**. A cada 6 mensagens trocadas, em background e sem flutuações de travamento na UI, o assistente ativa um sub-agente Gemini que lê o histórico recente, extrai o stack tecnológico, preferências de formato, regras de negócio e consolida essas informações em uma **Memória de Conhecimento**. Esta memória é usada dinamicamente em interações futuras para que o Baymax nunca se esqueça dos detalhes arquiteturais e restrições do seu projeto!

### 🗺️ 2. Geração Resiliente de Mapas Mentais (Mermaid)
A renderização de diagramas complexos em Mermaid frequentemente falha por erros sutis de quebra de sintaxe gerada por LLMs. O Baymax soluciona isso implementando um **Motor Personalizado de Limpeza e Tokenização de Sintaxe** no client-side (`Message.tsx`). Ele isola de forma inteligente:
*   Múltiplos nós na mesma linha e transpõe-os hierarquicamente.
*   Tratamento de aspas ausentes ou strings com caracteres especiais órfãos.
*   Correção de padrões de indentação inconsistentes.
_Resultado_: Mapas mentais consistentes, legíveis e 100% livres de erros de compilação gráfica de diagramas para o usuário final.

### 📋 3. Criação de Histórias de Usuário e Cenários de Teste Estruturados
Ao detalhar uma funcionalidade ou colar uma screenshot de uma tela, o Baymax identifica os fluxos críticos e gera:
*   **User Stories baseadas em BDD** (Ex: *Eu como usuário, quero... para...*).
*   **Casos de Teste Detalhados**: Organizados com precisão cirúrgica contendo Objetivo, Pré-condições, Passos/Procedimento e Resultado Esperado.

### 📥 4. Exportação Multiformato One-Click
Para preencher a lacuna entre a conversa guiada por IA e a ferramentaria corporativa de QA (como Jira, Azure DevOps ou ALM), a plataforma analisa dinamicamente se a mensagem do Baymax gerou casos de teste e habilita um menu de exportação instantânea com suporte a:
*   **Exportação para Excel (XLSX)** perfeitamente tabelado com colunas padronizadas.
*   **Exportação para PDF** com layout limpo e pronto de apresentação executiva.

### 🔗 5. Multimodalidade e Análise de Mídia
Os recrutadores podem carregar imagens (screenshots de logs de erro, protótipos de UI, designs do Figma) ou documentos em PDF (documentações funcionais ou Swagger de APIs) diretamente na barra de chat. O assistente correlaciona as referências visuais com as validações de comportamento de interface e regras de qualidade estabelecidas.

---

## 💅 Arquitetura de Código Organizada e Limpa

O código-fonte segue as melhores diretrizes de boas práticas e manutenibilidade recomendadas pela comunidade:

```text
├── components/          # Componentes visuais isolados, desacoplados e altamente tipados
│   ├── ChatWindow.tsx   # Gerenciador da tela principal de exibição da conversa
│   ├── Header.tsx       # Barra superior interativa com controle de exportação/limpeza
│   ├── Message.tsx      # Interpretador de Markdown, exportador e motor Mermaid
│   ├── MessageInput.tsx # Caixa inteligente de entrada com suporte a anexos e arrastar arquivos
│   └── Modal.tsx        # Visualizador de alta fidelidade para mídias anexas
├── services/            # Serviços externos de conexão com a API do Gemini
│   └── geminiService.ts # Inicializador resiliente de chat com estratégias de Backoff Exponencial (429)
├── utils/               # Utilitários puros reutilizáveis
│   └── fileUtils.ts     # Conversores de blobs de mídia, geradores de planilhas e PDFs estruturados
├── types.ts             # Declaração centralizada de contratos de interfaces e Typscript Enums
├── App.tsx              # Componente de controle master de estados persistidos e lógica assíncrona
└── metadata.json        # Manifest de controle do Applet e definições de permissão
```

---

## 💎 Soluções Desenvolvidas Contra Instabilidade de Redes e Cotas (Coping Strategies)

Como projetos em ambientes de prototipagem compartilham recursos limitados de API, implementamos soluções robustas de infraestrutura aplicacional:
1.  **Resiliência contra Código de Erro 429**: Implementação de um wrapper utilitário com **Backoff Exponencial e Jitter Aleatório** nas requisições do Gemini para contornar sobrecarga de requisições de cota temporária.
2.  **Tratamento de Interface Suave**: Se a conexão ou as cotas globais forem atingidas temporariamente por múltiplos acessos, o assistente avisa de forma calorosa no tom do Baymax, salvando as mensagens digitadas pelo usuário no LocalStorage para que nenhum dado seja perdido.

---

## 📈 Como Executar o Projeto Localmente

1.  Certifique-se de ter o **Node.js** instalado em sua máquina.
2.  Instale as dependências:
    ```bash
    npm install
    ```
3.  Configure sua chave de API do Gemini no seu arquivo `.env` local:
    ```env
    API_KEY=sua_chave_do_gemini_aqui
    ```
4.  Inicie o servidor de desenvolvimento:
    ```bash
    npm run dev
    ```
5.  Abra o navegador no endereço indicado (geralmente `http://localhost:3000`).

---

**"Eu estou satisfeito com o meu cuidado. E você, está pronto para elevar a qualidade do seu software?"**
