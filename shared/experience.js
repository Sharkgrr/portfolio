// Public, documented experience only. Keep illustrative walkthroughs out of this base.
// IDs provide stable references for the guide and future requirement comparisons.
export const profile = {
  name: 'Raphaela Oliveira',
  location: 'Florida, USA',
  currentRole: 'Software Engineer I at Blue Origin since August 2025',
  previousRole: 'Software Engineer at Itaú Unibanco, March 2020 to February 2025',
  education: 'B.S. Computer Science, São Judas Tadeu, 2019–2022',
  interests: ['FPS games', 'manga', 'travel'],
}

export const experience = [
  {
    id: 'backend-apis',
    caseId: 'apis',
    source: 'Itaú Unibanco',
    skills: ['Java', 'Kotlin', 'Spring Boot', 'SQL'],
    statement:
      'I built Java and Kotlin APIs with Spring Boot for insurance quotes, financing simulations, and secure customer access.',
    summary:
      'Java and Kotlin APIs for insurance quotes, financing simulations and secure customer access.',
  },
  {
    id: 'product-interfaces',
    caseId: 'interfaces',
    source: 'Blue Origin',
    skills: ['React', 'REST APIs'],
    statement:
      'I built React workflows backed by APIs to help people move spreadsheet-based work into a shared interface.',
    summary:
      'React workflows backed by APIs, helping people move spreadsheet-based work into a shared interface.',
  },
  {
    id: 'cloud-delivery',
    caseId: 'delivery',
    source: 'Blue Origin',
    skills: ['Terraform', 'AWS', 'CI/CD'],
    statement: 'I used Terraform and CI/CD to automate deployments and make releases repeatable.',
    summary: 'Terraform and CI/CD to automate deployments and make releases repeatable.',
  },
  {
    id: 'production-support',
    caseId: 'apis',
    source: 'Itaú Unibanco',
    skills: ['Splunk', 'CloudWatch', 'Production support'],
    statement:
      'I supported APIs after release and used logs and monitoring tools, including Splunk and CloudWatch, to investigate production issues.',
    summary: 'Production API support using logs, Splunk and CloudWatch.',
  },
]
