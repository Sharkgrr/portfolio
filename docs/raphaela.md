# Raphaela Oliveira — base pública de respostas

Esta referência é gerada a partir de shared/guideBackground.js, usado pela busca local do chatbot. Para atualizar, confira os fatos no currículo publicado ou nas páginas citadas, edite essa base e execute node scripts/generate-guide-notes.js. Os cartões resumidos de experiência continuam em shared/experience.js.

Inclua somente fatos públicos confirmados. Diferencie trabalho implementado, alternativas avaliadas e habilidades apenas listadas. Cursos não comprovam certificações profissionais. Não inclua informações privadas de conversas. Exemplos ilustrativos do site não comprovam decisões reais de arquitetura.

## Tecnologias listadas no currículo

Java, Kotlin, JavaScript, React, Spring Boot, SQL, REST APIs, GraphQL, Kafka, Microservices, AWS, ECS, Fargate, EKS, S3, Lambda, Step Functions, Terraform, Docker, CI/CD, MongoDB, DynamoDB, Databricks, Datadog, Splunk, CloudWatch, Grafana, Git, Figma, SonarQube, Agile, Scrum, UAT.

## overview

Fonte: src/assets/resume.pdf

Raphaela Oliveira é engenheira de software, com mais de 5 anos de experiência descritos no currículo, nos setores financeiro e aeroespacial. Trabalha na Blue Origin como Software Engineer I desde agosto de 2025. Antes, atuou no Itaú de março de 2020 a fevereiro de 2025, evoluindo de estagiária para júnior e pleno. Sua atuação inclui APIs Java/Kotlin, Spring Boot, interfaces React, automação de entregas em AWS e suporte a sistemas em produção.

### English

Raphaela Oliveira is a software engineer whose résumé describes 5+ years across financial services and aerospace. She has been a Software Engineer I at Blue Origin since August 2025. At Itaú, March 2020–February 2025, she progressed from intern to junior and mid-level engineer. Her work includes Java/Kotlin APIs, Spring Boot, React interfaces, AWS delivery automation and production support.

## skills

Fonte: src/assets/resume.pdf

A base técnica documentada inclui:
• Linguagens e frameworks: Java, Kotlin, JavaScript, React, Spring Boot e SQL.
• Backend: REST APIs, GraphQL, Kafka e microsserviços.
• Cloud e entrega: AWS, Terraform, Docker e CI/CD.
• Dados: MongoDB, DynamoDB e Databricks.
• Observabilidade: Datadog, Splunk, CloudWatch e Grafana.
• Ferramentas e práticas: Git, Figma, SonarQube, Agile/Scrum e UAT.

O currículo descreve aplicações concretas de Java/Kotlin, React, Terraform e observabilidade. As demais constam na lista de habilidades; isso não estabelece o mesmo nível de profundidade em todas.

### English

Documented toolkit:
• Languages/frameworks: Java, Kotlin, JavaScript, React, Spring Boot and SQL.
• Backend: REST APIs, GraphQL, Kafka and microservices.
• Cloud/delivery: AWS, Terraform, Docker and CI/CD.
• Data: MongoDB, DynamoDB and Databricks.
• Observability: Datadog, Splunk, CloudWatch and Grafana.
• Tools/practices: Git, Figma, SonarQube, Agile/Scrum and UAT.

The résumé describes concrete Java/Kotlin, React, Terraform and observability work. Other entries are listed skills, not evidence of equal depth in every tool.

## cloud

Fonte: src/assets/resume.pdf

No currículo, Raphaela lista os serviços AWS ECS, Fargate, EKS, S3, Lambda e Step Functions. CloudWatch também aparece na experiência de monitoramento.

• Implementação descrita: pipelines Terraform/CI/CD para ECS/Fargate na Blue Origin; encaminhamento de logs com Lambda; Lambda agendada/cron no Itaú; monitoramento com CloudWatch.
• Avaliação de arquitetura: Lambda, Step Functions e EKS no Itaú. Avaliar uma opção não significa ter implementado todos esses serviços em produção.
• S3 aparece na lista de habilidades, sem um caso profissional detalhado no currículo.

DynamoDB também está listado entre as tecnologias de dados.

### English

Her résumé lists AWS ECS, Fargate, EKS, S3, Lambda and Step Functions, plus CloudWatch in monitoring experience.

• Described implementation: Terraform/CI/CD pipelines for ECS/Fargate at Blue Origin; Lambda log forwarding; scheduled Lambda/cron jobs at Itaú; CloudWatch monitoring.
• Architecture evaluation: Lambda, Step Functions and EKS at Itaú. Evaluation does not establish production implementation of every service.
• S3 is listed as a skill without a detailed professional case.

DynamoDB is also listed in the data toolkit.

## portfolio

Fonte: README.md; infra/rum; infra/bootstrap

Este portfólio usa React e Vite, com hospedagem no GitHub Pages. O chatbot pesquisa os textos públicos localmente, sem OpenAI. O PDF é lido no navegador.

A infraestrutura do projeto configura CloudWatch RUM para telemetria, Cognito Identity Pool para credenciais temporárias do navegador, IAM/STS com OIDC para o GitHub Actions e S3 para o estado do Terraform. Isso descreve este projeto pessoal; não deve ser confundido com todos os serviços usados profissionalmente por Raphaela.

### English

This portfolio uses React and Vite, hosted on GitHub Pages. Its chatbot searches public notes locally without OpenAI; PDFs are read in the browser.

The project configures CloudWatch RUM telemetry, a Cognito Identity Pool for temporary browser credentials, IAM/STS with OIDC for GitHub Actions, and S3 for Terraform state. These are personal-project implementation details, separate from professional experience.

## backend

Fonte: src/assets/resume.pdf

No Itaú, desenvolveu APIs Java/Kotlin com Spring Boot para cotações de seguros, simulações de financiamento e acesso seguro de clientes. Na Blue Origin, o currículo descreve APIs Java/Kotlin para fornecedores, atribuição de compradores e acordos de longo prazo, incluindo atualizações direcionadas para proteger campos controlados por gestores.

REST APIs, GraphQL, Kafka e microsserviços aparecem na lista de habilidades. O documento não detalha um projeto específico para cada uma dessas tecnologias.

### English

At Itaú she built Java/Kotlin and Spring Boot APIs for insurance quotations, financing simulations and secure customer access. At Blue Origin, the résumé describes Java/Kotlin APIs for suppliers, buyer assignment and long-term agreements, with targeted updates protecting manager-controlled fields.

REST APIs, GraphQL, Kafka and microservices are listed skills; the document does not detail a separate project for every technology.

## frontend

Fonte: src/assets/resume.pdf

Na Blue Origin, criou fluxos React integrados a APIs para gestão de fornecedores, atribuição de compradores e acordos de longo prazo. Modernizou um cadastro de fornecedores baseado em Excel com um portal centralizado utilizado por mais de 30 gestores. Também propôs e implementou a estrutura inicial de uma SPA para portais internos. JavaScript consta na lista de habilidades.

### English

At Blue Origin she developed API-backed React workflows for suppliers, buyer assignment and long-term agreements. She modernized Excel-based supplier registration into a centralized portal used by 30+ commodity managers, and proposed and implemented an initial SPA shell for internal portals. JavaScript is listed among her skills.

## delivery

Fonte: src/assets/resume.pdf

Na Blue Origin, construiu pipelines Terraform/CI/CD do zero para implantar em ECS/Fargate, substituindo processos manuais. O currículo informa cerca de 5 minutos para deploy em desenvolvimento e adoção/extensão por três equipes de engenharia. Docker também está listado como habilidade. Esses resultados são do contexto documentado, não uma promessa para qualquer ambiente.

### English

At Blue Origin she built Terraform-based CI/CD pipelines from scratch for ECS/Fargate, replacing manual deployments. The résumé reports roughly five-minute development deployments and adoption/extension by three engineering teams. Docker is also listed as a skill. Those results describe that context, not a guarantee for every environment.

## data

Fonte: src/assets/resume.pdf

SQL, MongoDB, DynamoDB e Databricks constam no currículo. O portfólio inclui SQL e Databricks no toolkit de dados, ao lado de APIs e interfaces. O material não especifica anos por ferramenta, tamanho de bases, modelagem detalhada ou responsabilidade de administração desses bancos.

### English

SQL, MongoDB, DynamoDB and Databricks are listed in her résumé. The portfolio includes SQL and Databricks in her data toolkit alongside APIs and interfaces. The material does not specify years per tool, database scale, detailed schemas or database administration ownership.

## observability

Fonte: src/assets/resume.pdf

Deu suporte a APIs em produção no Itaú, usando Splunk e CloudWatch para monitoramento e investigação de problemas. Na Blue Origin, criou dashboards JSON no Datadog, automatizou o encaminhamento de logs via Lambda e integrou RUM para acompanhar desempenho do frontend e sinais de frustração. Grafana também consta na lista de habilidades.

### English

She supported production APIs at Itaú using Splunk and CloudWatch for monitoring and troubleshooting. At Blue Origin she built Datadog JSON dashboards, automated log forwarding through Lambda and integrated RUM for frontend performance and user frustration signals. Grafana is also listed as a skill.

## testing

Fonte: src/assets/resume.pdf

O currículo registra automação de testes e fluxos de entrega no Itaú, com SonarQube, CI/CD e suporte à produção. UAT aparece na lista de práticas. Não estão documentados frameworks específicos, percentual de cobertura nem uma estratégia completa de testes; esses detalhes precisam ser confirmados.

### English

The résumé records automated tests and delivery workflows at Itaú, with SonarQube, CI/CD and production support. UAT is listed as a practice. Specific testing frameworks, coverage percentages and a complete test strategy are not documented and should be confirmed.

## security

Fonte: src/assets/resume.pdf

O trabalho documentado inclui APIs de acesso seguro a clientes no Itaú, fluxos de acesso com Okta na Blue Origin e atualizações direcionadas para proteger campos controlados por gestores. Isso não estabelece uma certificação de segurança nem detalha protocolos de autenticação adotados.

### English

Documented work includes secure customer access APIs at Itaú, Okta access workflows at Blue Origin and targeted updates protecting manager-controlled fields. This does not establish a security certification or specify the authentication protocols used.

## collaboration

Fonte: src/assets/resume.pdf

No Itaú, colaborou com equipes multidisciplinares desde requisitos e viabilidade técnica até implementação e release. Na Blue Origin, os pipelines foram adotados e estendidos por três equipes. Agile/Scrum, Git e Figma estão na lista de ferramentas e práticas. Não há afirmação de gestão formal de pessoas no material.

### English

At Itaú she collaborated across functions from requirements and technical feasibility through implementation and release. At Blue Origin, three teams adopted and extended her pipelines. Agile/Scrum, Git and Figma are listed tools/practices. The material does not establish formal people-management responsibility.

## blue

Fonte: src/assets/resume.pdf

Desde agosto de 2025, Raphaela atua como Software Engineer I na Blue Origin, na Flórida. O currículo descreve automação de procurement: portal de fornecedores, APIs Java/Kotlin e fluxos React, proteção de campos, uma estrutura inicial de SPA, pipelines Terraform para ECS/Fargate, observabilidade com Datadog/Lambda/RUM e fluxos de acesso com Okta.

### English

Since August 2025, Raphaela has worked as a Software Engineer I at Blue Origin in Florida. Her résumé describes procurement automation: supplier portals, Java/Kotlin APIs and React workflows, protected fields, an initial SPA shell, Terraform pipelines for ECS/Fargate, Datadog/Lambda/RUM observability and Okta access workflows.

## itau

Fonte: src/assets/resume.pdf

No Itaú Unibanco, de março de 2020 a fevereiro de 2025, passou de estagiária a júnior e pleno. Trabalhou em APIs de seguros, simulações de financiamento e acesso seguro de clientes com Java/Kotlin e Spring Boot. Participou de decisões sobre integrações e fluxos AWS, avaliou Lambda/Step Functions/EKS, usou Lambda agendada/cron e atuou em testes, entrega e suporte à produção.

### English

At Itaú Unibanco, March 2020–February 2025, she progressed from intern to junior and mid-level engineer. She built insurance, financing simulation and secure access APIs in Java/Kotlin and Spring Boot, participated in integration/AWS architecture decisions, evaluated Lambda/Step Functions/EKS, used scheduled Lambda/cron jobs, and worked on testing, delivery and production support.

## awards

Fonte: src/assets/resume.pdf; src/pages/Recognition.jsx

Na Blue Origin, cocriou DRILL, uma solução GenAI para extrair dados de desenhos de engenharia. A equipe recebeu o Golden Rivet Award de Best Technical Execution em fevereiro de 2026; o código foi reutilizado em produção por outra equipe. No Itaú, recebeu Merit Bonus em abril de 2024 por contribuições a um serviço de seguro auto e fluxos de backend/simulação. O material não identifica o modelo de IA ou o provedor do DRILL.

### English

At Blue Origin she co-developed DRILL, a GenAI solution extracting data from engineering drawings. The team received the Golden Rivet Award for Best Technical Execution in February 2026; another team reused its code in production. At Itaú she received a Merit Bonus in April 2024 for auto insurance and backend/simulation contributions. The material does not identify DRILL’s AI model or provider.

## learning

Fonte: src/pages/Learning.jsx; src/assets/resume.pdf

O portfólio registra: Site Reliability Engineering (2024), Ethical Web Hacking na 42 São Paulo (2024), Getting Started with Serverless da AWS (2023), AWS Academy Cloud Foundations (2021), Cisco Introduction to IoT (2021) e Lifelong Learning da Certiprof (2020). São cursos e treinamentos documentados; não comprovam certificações profissionais como AWS Solutions Architect.

### English

The portfolio records Site Reliability Engineering (2024), Ethical Web Hacking at 42 São Paulo (2024), AWS Getting Started with Serverless (2023), AWS Academy Cloud Foundations (2021), Cisco Introduction to IoT (2021) and Certiprof Lifelong Learning (2020). These are documented courses/training, not evidence of professional certifications such as AWS Solutions Architect.

## education

Fonte: src/assets/resume.pdf

Raphaela concluiu o bacharelado em Ciência da Computação (B.S. Computer Science) na Universidade São Judas Tadeu, no Brasil, em 2022.

### English

Raphaela completed a Bachelor of Science in Computer Science at Universidade São Judas Tadeu, Brazil, in 2022.

## location

Fonte: src/assets/resume.pdf

O currículo informa Melbourne, Flórida, Estados Unidos. O material não estabelece preferência por trabalho remoto, disponibilidade para mudança ou autorização de trabalho.

### English

Her résumé lists Melbourne, Florida, USA. It does not establish remote-work preferences, relocation availability or work authorization.

## interests

Fonte: src/pages/About.jsx

Fora do trabalho, o portfólio destaca jogos FPS, mangás e viagens.

### English

Outside engineering, her portfolio highlights FPS games, manga and travel.

## contact

Fonte: src/components/LinkedIn.jsx

O canal público de contato no portfólio é o LinkedIn: https://www.linkedin.com/in/raphaelaoliveirajava . Você pode conversar com Raphaela sobre projetos, detalhes técnicos e oportunidades. Não há e-mail de contato publicado nessa base.

### English

The portfolio’s public contact channel is LinkedIn: https://www.linkedin.com/in/raphaelaoliveirajava . Contact Raphaela about projects, technical details or opportunities. This knowledge base does not publish a contact email.

## duration

Fonte: src/assets/resume.pdf

O cargo atual documentado de Raphaela é Software Engineer I na Blue Origin, desde agosto de 2025. Antes, ela chegou ao nível pleno no Itaú (outubro de 2024 a fevereiro de 2025), após atuar como estagiária e júnior.

O currículo descreve mais de 5 anos de experiência profissional. Os níveis variam entre empresas: o título Engineer I não deve ser convertido automaticamente em júnior, pleno ou sênior. Também não há um cargo sênior documentado no currículo.

### English

Raphaela’s documented current title is Software Engineer I at Blue Origin, since August 2025. Previously, she reached mid-level engineer at Itaú (October 2024–February 2025), following intern and junior roles.

The résumé describes 5+ years of professional experience. Levels differ between companies: Engineer I should not automatically be mapped to junior, mid-level or senior. The résumé does not document a senior title.

## impact

Fonte: src/assets/resume.pdf

Resultados relatados no currículo:
• Portal de fornecedores utilizado por mais de 30 gestores, com processamento de aproximadamente três dias para horas e atualizações individuais em minutos.
• Deploy em desenvolvimento de aproximadamente cinco minutos; pipelines adotados e estendidos por três equipes.
• Contribuições a produtos do Itaú descritos com públicos de 100 mil, 70 mil e 110 mil usuários, respectivamente; são números dos produtos, não usuários atribuíveis exclusivamente ao trabalho dela.
• DRILL premiado, com código reutilizado por outra equipe em produção.

### English

Reported résumé outcomes:
• A supplier portal used by 30+ managers, reducing overall processing from roughly three days to hours and individual updates to minutes.
• Roughly five-minute development deployments; pipelines adopted and extended by three teams.
• Contributions to Itaú products reported to serve 100K, 70K and 110K users respectively; these are product audiences, not users attributable solely to her contribution.
• Award-winning DRILL work reused in production by another team.

## projects

Fonte: src/assets/resume.pdf

Exemplos documentados: APIs de seguros, financiamento e acesso a clientes no Itaú; portal de fornecedores e fluxos de procurement na Blue Origin; pipelines Terraform para ECS/Fargate; dashboards e integração de logs/RUM; e DRILL, cocriado para extrair dados de desenhos de engenharia. Os walkthroughs interativos deste site também incluem cenários ilustrativos, que não são descrições literais de sistemas internos.

### English

Documented examples include insurance, financing and customer access APIs at Itaú; supplier portals and procurement workflows at Blue Origin; Terraform pipelines for ECS/Fargate; dashboards and log/RUM integration; and co-developed DRILL for engineering drawing extraction. The site’s interactive walkthroughs also contain illustrative scenarios, not literal descriptions of internal systems.
