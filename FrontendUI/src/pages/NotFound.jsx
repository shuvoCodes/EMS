import { Link } from 'react-router-dom'

export default function NotFound() {
  return <main className="not-found"><span>404</span><h1>Page not found</h1><p>The requested workspace does not exist.</p><Link to="/dashboard">Go to dashboard</Link></main>
}
