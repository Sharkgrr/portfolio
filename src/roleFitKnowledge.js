import { experience } from '../shared/experience.js'

const topicPrompts = [
  {
    id: 'backend-apis',
    label: 'Build an API',
    keywords: /\b(api|apis|java|kotlin|backend|spring)\b/i,
    question: 'How did you test a change to an insurance quote API before release?',
  },
  {
    id: 'product-interfaces',
    label: 'Build a product interface',
    keywords: /\b(react|frontend|interface|interfaces|manual|spreadsheet|ui)\b/i,
    question: 'How did you decide what users could edit and what the interface should protect?',
  },
  {
    id: 'cloud-delivery',
    label: 'Automate deployments',
    keywords: /\b(deploy\w*|terraform|ci\/cd|cloud|automat\w*)\b/i,
    question: 'Which manual step did you automate first, and how did you verify the result?',
  },
  {
    id: 'production-support',
    label: 'Investigate production issues',
    keywords: /\b(production|issues|logs|monitor\w*|splunk|cloudwatch|timeout\w*)\b/i,
    question: 'What would you check first if a financing API started timing out?',
  },
]
export const topics = topicPrompts.map((topic) => {
  const fact = experience.find((item) => item.id === topic.id)
  return { ...topic, source: fact.source, experience: fact.statement, caseId: fact.caseId }
})

export function replyFor(message) {
  const exact = topics.find((topic) => topic.label === message)
  const matches = exact
    ? [exact]
    : topics.filter((topic) => topic.keywords.test(message)).slice(0, 2)
  return matches.length
    ? { matches }
    : {
        matches: [],
        fallback:
          'I don’t have a prepared answer for that topic. This guided chat covers APIs, React interfaces, deployments, and production support. For other questions, connect with me on LinkedIn — I’d be happy to compare notes.',
      }
}
