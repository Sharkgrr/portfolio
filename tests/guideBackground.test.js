import test from 'node:test'
import assert from 'node:assert/strict'
import { answerLocally } from '../shared/localGuide.js'
import { background } from '../shared/guideBackground.js'
const answer = (...questions) =>
  answerLocally(questions.map((content) => ({ role: 'user', content })))

const questions = [
  ['qual o nivel de raphaela', 'duration', /cargo atual documentado.*Software Engineer I/],
  ['Qual é o nível da Raphaela?', 'duration', /nível pleno no Itaú/],
  ['Qual a senioridade dela?', 'duration', /não deve ser convertido automaticamente/],
  ['Ela é júnior, plena ou sênior?', 'duration', /não há um cargo sênior documentado/],
  ['Ela é plena?', 'duration', /nível pleno no Itaú/],
  ['Qual o cargo atual da Raphaela?', 'duration', /Software Engineer I na Blue Origin/],
  ['Qual o nível dela na Blue Origin?', 'duration', /níveis variam entre empresas/],
  ['What is Raphaela’s level?', 'duration', /documented current title is Software Engineer I/],
  ['What is her professional level?', 'duration', /mid-level engineer at Itaú/],
  ['Is she junior or senior?', 'duration', /does not document a senior title/],
  ['What is her job title?', 'duration', /Software Engineer I/],
  ['quais servicos Raphaela conhece?', 'cloud', /ECS.*Fargate/],
  ['Quais serviços AWS ela já usou?', 'cloud', /Implementação descrita/],
  ['Which AWS services does Raphaela know?', 'cloud', /Architecture evaluation/],
  ['serviços', 'cloud', /Lambda/],
  ['Ela conhece Step Functions?', 'cloud', /Avaliação de arquitetura/],
  ['What about EKS?', 'cloud', /Evaluation does not establish/],
  ['quais tecnologias conhece?', 'skills', /JavaScript/],
  ['Quais linguagens ela usa?', 'skills', /Java.*Kotlin/],
  ['O que ela sabe fazer?', 'skills', /SQL/],
  ['What is her tech stack?', 'skills', /GraphQL/],
  ['Que ferramentas ela conhece?', 'skills', /SonarQube/],
  ['Qual experiencia Raphaela tem?', 'overview', /5 anos/],
  ['Quem é Raphaela?', 'overview', /Blue Origin/],
  ['Fale sobre ela', 'overview', /Itaú/],
  ['Tell me about Raphaela', 'overview', /financial services/],
  ['Quantos anos de experiência ela tem?', 'duration', /5 anos/],
  ['How many years of experience does she have?', 'duration', /5\+ years/],
  ['Onde ela trabalha?', 'blue', /Blue Origin/],
  ['Por quais empresas passou?', 'itau', /Itaú/],
  ['O que ela fez na Blue Origin?', 'blue', /procurement/],
  ['Como foi a carreira no Itaú?', 'itau', /estagiária/],
  ['What did she do at Itaú?', 'itau', /Spring Boot/],
  ['Ela conhece JavaScript?', 'frontend', /JavaScript/],
  ['What is her React experience?', 'frontend', /React/],
  ['Ela trabalha com backend?', 'backend', /Java\/Kotlin/],
  ['O que ela fez com Spring Boot?', 'backend', /Spring Boot/],
  ['How has she used Terraform and CI/CD?', 'delivery', /three engineering teams/],
  ['Como ela faz deploy?', 'delivery', /ECS\/Fargate/],
  ['Quais bancos de dados conhece?', 'data', /MongoDB.*DynamoDB/],
  ['What databases does she know?', 'data', /Databricks/],
  ['Como ela monitora produção?', 'observability', /Splunk/],
  ['Datadog', 'observability', /JSON dashboards/],
  ['Qual experiência ela tem com RUM?', 'observability', /Blue Origin/],
  [
    'What experience does she have investigating production issues?',
    'observability',
    /troubleshooting/,
  ],
  ['Ela tem experiência com testes?', 'testing', /SonarQube/],
  ['How did she test APIs?', 'testing', /coverage/],
  ['E segurança?', 'security', /Okta/],
  ['Como colabora com equipes?', 'collaboration', /multidisciplinares/],
  ['Quais prêmios recebeu?', 'awards', /Golden Rivet Award/],
  ['O que é DRILL?', 'awards', /GenAI/],
  ['Has she worked with generative AI?', 'awards', /engineering drawings/],
  ['Que cursos ela fez?', 'learning', /Cloud Foundations/],
  ['What is her AWS certification?', 'learning', /not evidence of professional certifications/],
  ['Qual é a formação dela?', 'education', /2022/],
  ['Onde ela mora?', 'location', /Melbourne/],
  ['O que ela gosta de fazer fora do trabalho?', 'interests', /mangás/],
  ['Como entrar em contato?', 'contact', /linkedin.com/],
  ['Quais resultados ela alcançou?', 'impact', /30 gestores/],
  ['What impact did her work have?', 'impact', /product audiences/],
  ['Me dê exemplos de projetos', 'projects', /DRILL/],
  ['Quais serviços usamos neste portfólio?', 'portfolio', /Cognito/],
]
for (const [question, topic, expected] of questions) {
  test(`documented answer: ${question}`, () => {
    const result = answer(question)
    assert.ok(result.topics?.includes(topic), JSON.stringify(result))
    assert.match(result.text, expected)
  })
}
test('all background topics have provenance and bilingual answers', () => {
  assert.equal(new Set(background.map(({ id }) => id)).size, background.length)
  for (const item of background) {
    assert.ok(item.source && item.pt && item.en && item.terms.length)
  }
})
test('follow-ups reuse broad topics and new topics replace them', () => {
  assert.deepEqual(answer('Quais serviços conhece?', 'mais detalhes').topics, ['cloud'])
  assert.deepEqual(answer('Quais serviços conhece?', 'e bancos de dados?').topics, ['data'])
  assert.match(answer('Quais serviços conhece?', 'e Python?').text, /não está documentada/)
})
test('unknown skill depth, private facts and unsupported tools remain bounded', () => {
  for (const question of [
    'Quantos anos ela tem de Java?',
    'Qual o salário dela?',
    'Ela tem experiência com Python?',
    'Qual o nível de inglês da Raphaela?',
    'Qual o nível dela em Java?',
  ]) {
    assert.match(answer(question).text, /não está documentada/)
  }
  assert.match(answer('Does she know Java and Python?').text, /Python: I could not find/)
  assert.doesNotMatch(answer('JavaScript').text, /insurance quotations/)
  assert.match(answer('What is her English level?').text, /undocumented/)
  assert.match(answer('What is her React proficiency?').text, /undocumented/)
})
