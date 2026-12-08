import { Activity, BookOpen, Cloud, Layers, Network, ShieldCheck } from 'lucide-react'
import Eyebrow from '../components/Eyebrow.jsx'

const courses = [
  {
    icon: Activity,
    title: 'Site Reliability Engineering',
    provider: 'Training / 2024',
    description:
      'A focus on software reliability and operating services in production — complementing my work with monitoring, troubleshooting, and delivery.',
  },
  {
    icon: ShieldCheck,
    title: 'Ethical Web Hacking',
    provider: '42 São Paulo / 2024',
    description:
      'Training in ethical web hacking, adding a security perspective to how I think about web applications and APIs.',
  },
  {
    icon: Cloud,
    title: 'Getting Started with Serverless',
    provider: 'AWS / 2023',
    description:
      'An introduction to serverless computing, alongside my practical experience evaluating and using AWS Lambda workflows.',
  },
  {
    icon: Layers,
    title: 'Cloud Foundations',
    provider: 'AWS Academy / 2021',
    description:
      'Foundational cloud training that supports the broader AWS toolkit I use for infrastructure and application delivery.',
  },
  {
    icon: Network,
    title: 'Introduction to IoT',
    provider: 'Cisco / 2021',
    description:
      'An introduction to the Internet of Things, extending my learning beyond application code to connected systems.',
  },
  {
    icon: BookOpen,
    title: 'Lifelong Learning',
    provider: 'Certiprof / 2020',
    description:
      'Continued learning as an ongoing practice — building new skills as my work evolves from financial services to aerospace.',
  },
]
export default function Learning() {
  return (
    <section className="learningPage sectionPad" aria-labelledby="learning-title">
      <Eyebrow>Courses / continued learning</Eyebrow>
      <h1 id="learning-title">Keep building. Keep learning.</h1>
      <p className="sectionIntro">
        Continued learning across reliability, cloud, security, and connected systems.
      </p>
      <div className="courseGrid">
        {courses.map(({ icon: Icon, title, provider, description }) => (
          <article key={title}>
            <div className="courseTitle">
              <Icon size={28} aria-hidden="true" />
              <h2>{title}</h2>
            </div>
            <Eyebrow>{provider}</Eyebrow>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
