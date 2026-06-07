import mermaid from 'mermaid';

mermaid.initialize({ startOnLoad: false });

async function test() {
  try {
    await mermaid.parse(`mindmap
  root
    "Cadastro (Novo Aluno)"      "Caminho Fel"
`);
  } catch (e) {
    console.log("Mindmap error:", e.message);
  }

  try {
    await mermaid.parse(`graph TD
  "Cadastro (Novo Aluno)"      "Caminho Fel"
`);
  } catch (e) {
    console.log("Graph error:", e.message);
  }
}

test();
