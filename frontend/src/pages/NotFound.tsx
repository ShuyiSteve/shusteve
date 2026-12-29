import { Link } from 'react-router-dom'
import { usePageMeta } from '../components'

export default function NotFound() {
  usePageMeta('Page not found', '')
  return (
    <>
      <p className="page"><Link to="/">Home page</Link></p>
    </>
  )
}
