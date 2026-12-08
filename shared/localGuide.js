import { experience } from './experience.js'
import { JOB_PREFIX } from './jobFit.js'
import { background, documentedSkills } from './guideBackground.js'

const normalize = (text) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const has = (text, term) =>
  new RegExp(
    `(^|[^a-z0-9])${normalize(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`,
  ).test(normalize(text))
const aliases = {
  'backend-apis': [
    'backend',
    'back-end',
    'api',
    'apis',
    'java',
    'kotlin',
    'spring',
    'spring boot',
    'sql',
    'insurance',
    'seguros',
    'financing',
    'financiamento',
  ],
  'product-interfaces': [
    'react',
    'frontend',
    'front-end',
    'interface',
    'interfaces',
    'spreadsheet',
    'planilha',
    'planilhas',
    'ui',
  ],
  'cloud-delivery': [
    'terraform',
    'aws',
    'cloud',
    'nuvem',
    'ci/cd',
    'cicd',
    'deploy',
    'deployments',
    'deployment',
    'entrega',
    'implantacao',
    'automatizar',
  ],
  'production-support': [
    'production',
    'producao',
    'support',
    'suporte',
    'logs',
    'monitoring',
    'monitoramento',
    'splunk',
    'cloudwatch',
    'incidente',
    'incidentes',
    'issues',
  ],
}
const portuguese = (text) =>
  /\b(qual|quais|como|voce|ela|tem|sobre|experiencia|vaga|requisitos|trabalhou|trabalho|formacao|onde|mais|isso|dela|fale|resuma|obrigad[oa]|oi|ola|servicos|servico|conhece|sabe|tecnologias|linguagens|ferramentas|cursos|premios|bancos|dados|contato|e|anos)\b/.test(
    normalize(text),
  )
const pt = {
  'backend-apis':
    'Desenvolveu APIs em Java e Kotlin com Spring Boot para cotações de seguros, simulações de financiamento e acesso seguro de clientes.',
  'product-interfaces':
    'Criou fluxos em React integrados a APIs para transformar processos baseados em planilhas em uma interface compartilhada.',
  'cloud-delivery':
    'Usou Terraform e CI/CD para automatizar implantações e tornar as entregas repetíveis.',
  'production-support':
    'Deu suporte a APIs em produção e investigou problemas usando logs, Splunk e CloudWatch.',
}
function findRecords(text) {
  return experience
    .map((record) => ({
      record,
      score: aliases[record.id].filter((term) => has(text, term)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ record }) => record)
}
const describe = (records, isPt) =>
  records
    .map(
      (record) =>
        `${record.source}: ${isPt ? pt[record.id] : record.summary}\n${isPt ? 'Tecnologias e temas documentados' : 'Documented technologies and topics'}: ${record.skills.join(', ')}.`,
    )
    .join('\n\n')
const unknown = (isPt) =>
  isPt
    ? 'Não encontrei essa informação nos textos do portfólio. Isso significa que ela não está documentada, não que Raphaela não tenha essa experiência. Confirme esse ponto diretamente com ela.'
    : 'I could not find that information in the portfolio text. It is undocumented, not evidence that Raphaela lacks the experience. Please confirm it with her directly.'

export function compareJob(description, isPt = portuguese(description)) {
  const requirements = description
    .split(/\n+|[.;]\s+/)
    .map((line) => line.replace(/^[-*•\s]+/, '').trim())
    .filter(Boolean)
  const records = findRecords(description)
  const skills = documentedSkills.filter((skill) => has(description, skill))
  const headings = isPt
    ? [
        'Comparação local por termos, sem pontuação de compatibilidade.',
        'Tecnologias mencionadas e documentadas',
        'Experiência relacionada',
        'Requisitos a confirmar',
      ]
    : [
        'Local term comparison, without a compatibility score.',
        'Mentioned and documented technologies',
        'Related experience',
        'Requirements to confirm',
      ]
  return {
    text: [
      headings[0],
      `${headings[1]}\n${skills.length ? skills.join(', ') : isPt ? 'Nenhuma correspondência exata encontrada.' : 'No exact matches found.'}`,
      `${headings[2]}\n${records.length ? describe(records, isPt) : unknown(isPt)}`,
      `${headings[3]}\n${requirements.map((line) => `• ${line}`).join('\n')}`,
      isPt
        ? 'Cada requisito acima precisa de confirmação, mesmo quando menciona uma tecnologia documentada. A busca não verifica senioridade, anos por tecnologia, certificações ou todas as condições da vaga. Qual requisito você gostaria de explorar?'
        : 'Each requirement above needs confirmation, even when it mentions a documented technology. Search does not verify seniority, years per technology, certifications or every condition of the role. Which requirement would you like to explore?',
    ].join('\n\n'),
    sourceIds: records.map((record) => record.id),
  }
}

const relatedRecords = {
  backend: ['backend-apis'],
  frontend: ['product-interfaces'],
  delivery: ['cloud-delivery'],
  cloud: ['cloud-delivery', 'production-support'],
  observability: ['production-support'],
  blue: ['product-interfaces', 'cloud-delivery'],
  itau: ['backend-apis', 'production-support'],
}
const byId = (id) => background.find((entry) => entry.id === id)
const unsupportedTools = [
  'Python',
  'Azure',
  'GCP',
  'Angular',
  'Rust',
  'Ruby',
  'Jenkins',
  'Jest',
  'JUnit',
]

function retrieve(question) {
  const text = normalize(question)
  const withoutSubject = text
    .replace(/\b(raphaela|rafaela|ela|she|her|voce|you)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  // Prefer specific questions to generic words that also occur in them.
  if (/\b(certific\w*|courses|curso|cursos|training|treinamento)\b/.test(text))
    return [byId('learning')]
  if (
    /\b(onde trabalha|where does .* work|empresas|companies|onde trabalhou|where .* worked)\b/.test(
      withoutSubject,
    )
  )
    return [byId('blue'), byId('itau')]
  if (/\b(este|esse|neste|nesse|this)\s+(site|website|portfolio|portifolio)\b/.test(text))
    return [byId('portfolio')]
  if (
    /\b(anos|years|quanto tempo|how long|senioridade|seniority|nivel|level|cargo|job title|junior|pleno|plena|senior)\b/.test(
      text,
    )
  )
    return [byId('duration')]
  if (/\b(test|tests|testing|testar|teste|testes|sonarqube|uat)\b/.test(text))
    return [byId('testing')]
  if (
    /^(o que (sabe|conhece|domina)( fazer)?|quais (os )?(conhecimentos|habilidades)|what (does )?know|what can do)[?!.\s]*$/.test(
      withoutSubject,
    )
  )
    return [byId('skills')]
  if (
    /^(qual (a )?experiencia( tem)?|tem experiencia|what (is )?(experience|background)|me conte sobre|conte sobre|fale sobre|tell me about)[?!.\s]*$/.test(
      withoutSubject,
    )
  )
    return [byId('overview')]
  if (has(text, 'Blue Origin') && (has(text, 'Itaú') || has(text, 'Unibanco')))
    return [byId('blue'), byId('itau')]
  const matches = background
    .map((entry) => ({
      entry,
      score: entry.terms
        .filter((term) => has(text, term) || has(withoutSubject, term))
        .reduce((score, term) => score + term.split(' ').length * 3, 0),
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(['blue', 'itau'].includes(b.entry.id)) -
          Number(['blue', 'itau'].includes(a.entry.id)),
    )
  if (!matches.length) return []
  const limit =
    /\b(e|and|tambem|also)\b/.test(text) && matches[1]?.score === matches[0].score ? 2 : 1
  return matches.slice(0, limit).map(({ entry }) => entry)
}

export function answerLocally(messages) {
  const questions = messages
    .filter((message) => message.role === 'user')
    .map((message) => message.content)
  const question = questions.at(-1) || ''
  const normalized = normalize(question)
  const explicitEnglish =
    /\b(what|which|does|how|where|tell|about|she|her|is|the|and|more|thanks)\b/.test(normalized)
  const isPt =
    portuguese(question) || (!explicitEnglish && questions.slice(0, -1).reverse().some(portuguese))
  if (question.startsWith(JOB_PREFIX)) return compareJob(question.slice(JOB_PREFIX.length))
  if (/^(oi|ola|hello|hi|hey)[!.\s]*$/.test(normalized))
    return {
      text: isPt
        ? 'Olá! Posso contar sobre a trajetória da Raphaela, tecnologias e serviços AWS, projetos, resultados, cursos e prêmios. Por exemplo: “quais serviços ela conhece?”, “o que fez na Blue Origin?” ou “qual a experiência com backend?”.'
        : 'Hi! Ask about Raphaela’s career, technologies and AWS services, projects, results, training and awards. Try “which services does she know?”, “what did she do at Blue Origin?” or “what is her backend experience?”.',
      sourceIds: [],
    }
  if (/^(obrigad[oa]|valeu|thanks|thank you)[!.\s]*$/.test(normalized))
    return {
      text: isPt
        ? 'Por nada! Podemos explorar outro projeto, tecnologia ou requisito de vaga.'
        : 'You’re welcome! We can explore another project, technology or job requirement.',
      sourceIds: [],
    }
  if (
    /\b(salary|salario|visa|visto|citizenship|cidadania|clearance|autorizacao|authorization|idade|age|remuneracao|pretensao|disponibilidade|availability)\b/.test(
      normalized,
    )
  )
    return { text: unknown(isPt), sourceIds: [] }
  if (
    /\b(anos|years|quanto tempo|how long)\b/.test(normalized) &&
    documentedSkills.some((skill) => has(question, skill))
  )
    return { text: unknown(isPt), sourceIds: [] }
  // Professional titles do not establish language proficiency or per-tool mastery.
  if (
    /\b(nivel|level|proficiencia|proficiency|fluente|fluent|fluencia|fluency)\b/.test(normalized) &&
    (documentedSkills.some((skill) => has(question, skill)) ||
      /\b(ingles|english|espanhol|spanish|frances|french|idioma|idiomas|language|languages|portugues|portuguese)\b/.test(
        normalized,
      ))
  )
    return { text: unknown(isPt), sourceIds: [] }

  let entries = retrieve(question)
  const unsupported = unsupportedTools.filter((tool) => has(question, tool))
  // A new unsupported tool is never replaced by the previous topic's experience.
  if (
    !entries.length &&
    !unsupported.length &&
    /^(e\s+)?(mais|detalhes|conte mais|fale mais|explique melhor|isso|more|tell me more|details|elaborate)(\s+(detalhes|sobre isso|about that|please|por favor))*[?!.\s]*$/.test(
      normalized,
    )
  ) {
    const previous = questions
      .slice(0, -1)
      .reverse()
      .find((text) => retrieve(text).length)
    if (previous) entries = retrieve(previous)
  }
  if (unsupported.length && !documentedSkills.some((skill) => has(question, skill))) entries = []
  if (!entries.length)
    return {
      text: [
        unknown(isPt),
        isPt
          ? 'Posso ajudar com serviços AWS, tecnologias, empresas, projetos, resultados, formação, cursos, prêmios e contato. Experimente perguntar por um desses assuntos.'
          : 'I can help with AWS services, technologies, employers, projects, results, education, training, awards and contact. Try asking about one of those topics.',
      ].join('\n\n'),
      sourceIds: [],
    }
  const sources = [...new Set(entries.map((entry) => entry.source))]
  return {
    text: [
      ...entries.map((entry) => entry[isPt ? 'pt' : 'en']),
      unsupported.length ? `${unsupported.join(', ')}: ${unknown(isPt)}` : '',
      `${isPt ? 'Fonte' : 'Source'}: ${sources
        .map((source) =>
          source
            .replace('src/assets/resume.pdf', isPt ? 'currículo publicado' : 'published résumé')
            .replace(/src\/pages\/(\w+)\.jsx/g, '$1')
            .replace('src/components/LinkedIn.jsx', 'LinkedIn / portfolio')
            .replace(
              'README.md; infra/rum; infra/bootstrap',
              isPt
                ? 'documentação e infraestrutura deste portfólio'
                : 'this portfolio’s documentation and infrastructure',
            ),
        )
        .join('; ')}.`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    sourceIds: [...new Set(entries.flatMap((entry) => relatedRecords[entry.id] || []))],
    topics: entries.map((entry) => entry.id),
  }
}
