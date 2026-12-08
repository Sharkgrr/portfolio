import { useRef, useState, useEffect } from 'react'
import { buildJobQuestion, MAX_JOB_LENGTH } from '../../shared/jobFit.js'
import { extractPdfText } from '../pdfText.js'

export default function JobFitForm({ onSend, disabled }) {
  const [description, setDescription] = useState('')
  const [reading, setReading] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const request = useRef(0)
  useEffect(
    () => () => {
      request.current++
    },
    [],
  )

  async function readFile(file) {
    if (!file || reading || disabled) return
    const id = ++request.current
    setReading(true)
    setError('')
    setNotice('Reading PDF on your device…')
    try {
      const text = await extractPdfText(file)
      if (id !== request.current) return
      setDescription(text)
      setNotice(`Text extracted from ${file.name}. Review it before sending.`)
    } catch (error) {
      if (id !== request.current) return
      setNotice('')
      setError(error.message || 'Unable to read this PDF. Paste the description instead.')
    } finally {
      if (id === request.current) setReading(false)
    }
  }

  return (
    <form
      className="jobFitForm"
      onSubmit={(event) => {
        event.preventDefault()
        try {
          onSend(buildJobQuestion(description))
        } catch (error) {
          setError(error.message)
        }
      }}
    >
      <h3>Explore a role together</h3>
      <p>
        Compare the requirements with documented experience and see what to discuss with Raphaela.
      </p>
      <label
        className="pdfDrop"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          void readFile(event.dataTransfer.files[0])
        }}
      >
        Choose or drop a PDF
        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={reading || disabled}
          onChange={(event) => {
            void readFile(event.target.files[0])
            event.target.value = ''
          }}
        />
        <span>Up to 5 MB · 15 pages · text PDFs</span>
      </label>
      <label htmlFor="job-description">Or paste a job description</label>
      <textarea
        id="job-description"
        rows={6}
        value={description}
        disabled={reading || disabled}
        onChange={(event) => {
          setDescription(event.target.value)
          setError('')
        }}
        placeholder="Role, responsibilities and requirements…"
        aria-describedby="job-length job-privacy"
      />
      <span id="job-length">
        {description.trim().length.toLocaleString()} / {MAX_JOB_LENGTH.toLocaleString()} characters
      </span>
      {description.trim().length > MAX_JOB_LENGTH && (
        <p role="alert">
          Shorten the text to the main requirements before sending. Nothing has been sent or cut.
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      <p id="job-privacy">
        The PDF and description stay on your device. Compare experience searches the documented
        portfolio text locally, using matching terms.
      </p>
      <button
        className="button primary"
        type="submit"
        disabled={
          disabled || reading || !description.trim() || description.trim().length > MAX_JOB_LENGTH
        }
      >
        Compare experience
      </button>
    </form>
  )
}
