import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { noticesApi } from '../api/notices'
import PageHeader from '../components/PageHeader'
import Loading from '../components/Loading'

export default function Notices() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  const load = () => noticesApi.list().then(setRows).finally(() => setLoading(false))
  useEffect(load, [])
  const create = async (event) => {
    event.preventDefault()
    try {
      await noticesApi.create({ title, body, audience: 'all', is_published: true })
      toast.success('Notice published')
      setTitle('')
      setBody('')
      load()
    } catch { /* API client shows backend error */ }
  }
  return (
    <>
      <PageHeader eyebrow="Communication" title="Notice Board" description="Create and review school announcements." />
      <div className="two-column">
        <section className="panel"><div className="panel-title"><div><span>New announcement</span><h2>Publish Notice</h2></div></div><form className="stack-form" onSubmit={create}><label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} required /></label><label>Message<textarea value={body} onChange={(e) => setBody(e.target.value)} required /></label><button className="primary-button">Publish notice</button></form></section>
        <section className="panel"><div className="panel-title"><div><span>Board</span><h2>Recent Notices</h2></div></div>{loading ? <Loading /> : <div className="notice-list">{rows.map((row) => <article key={row.id}><strong>{row.title}</strong><p>{row.body}</p><small>{row.audience} · {row.is_published ? 'Published' : 'Draft'}</small></article>)}</div>}</section>
      </div>
    </>
  )
}
