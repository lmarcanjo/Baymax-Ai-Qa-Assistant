import mermaid from 'mermaid';

mermaid.initialize({ startOnLoad: false });

async function test() {
  try {
    await mermaid.parse(`mindmap root
    "Cadastro (Novo Aluno)"      "Caminho Fel"
`);
    console.log("Mindmap parsed successfully!");
  } catch (e) {
    console.log("Mindmap error:", e.message);
  }
}

test();
