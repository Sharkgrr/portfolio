const LINKEDIN_URL = 'https://www.linkedin.com/in/raphaelaoliveirajava'
export default function LinkedIn({ children, className }) {
  return (
    <a className={className} href={LINKEDIN_URL} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
