import { writeFile } from 'node:fs/promises'
import { background, documentedSkills } from '../shared/guideBackground.js'

const document = `# Raphaela Oliveira — base pública de respostas

Esta referência é gerada a partir de shared/guideBackground.js, usado pela busca local do chatbot. Para atualizar, confira os fatos no currículo publicado ou nas páginas citadas, edite essa base e execute node scripts/generate-guide-notes.js. Os cartões resumidos de experiência continuam em shared/experience.js.

Inclua somente fatos públicos confirmados. Diferencie trabalho implementado, alternativas avaliadas e habilidades apenas listadas. Cursos não comprovam certificações profissionais. Não inclua informações privadas de conversas. Exemplos ilustrativos do site não comprovam decisões reais de arquitetura.

## Tecnologias listadas no currículo

${documentedSkills.join(', ')}.

${background.map((entry) => `## ${entry.id}\n\nFonte: ${entry.source}\n\n${entry.pt}\n\n### English\n\n${entry.en}`).join('\n\n')}
`
await writeFile(new URL('../docs/raphaela.md', import.meta.url), document)
