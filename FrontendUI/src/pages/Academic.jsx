import { useEffect, useState } from 'react'
import { academicApi } from '../api/academic'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Academic() {
  const [data, setData] = useState({ years: [], classes: [], sections: [], subjects: [], routines: [] })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([academicApi.years(), academicApi.classes(), academicApi.sections(), academicApi.subjects(), academicApi.routines()])
      .then(([years, classes, sections, subjects, routines]) => setData({ years, classes, sections, subjects, routines }))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loading label="Loading academic setup..." />
  return (
    <>
      <PageHeader eyebrow="Academic Core" title="Academic Setup" description="Academic years, class hierarchy, subjects and class routine." />
      <div className="summary-cards">
        {[
          ['Academic Years', data.years.length],
          ['Classes', data.classes.length],
          ['Sections', data.sections.length],
          ['Subjects', data.subjects.length],
          ['Routine Entries', data.routines.length],
        ].map(([label, value]) => <article key={label}><span>{label}</span><strong>{value}</strong></article>)}
      </div>
      <div className="two-column">
        <section className="panel"><div className="panel-title"><div><span>Hierarchy</span><h2>Classes</h2></div></div><DataTable columns={[{ key: 'name', label: 'Class' }, { key: 'numeric_level', label: 'Level' }]} rows={data.classes} /></section>
        <section className="panel"><div className="panel-title"><div><span>Subjects</span><h2>Course list</h2></div></div><DataTable columns={[{ key: 'name', label: 'Subject' }, { key: 'code', label: 'Code' }, { key: 'full_marks', label: 'Marks' }]} rows={data.subjects} /></section>
      </div>
      <section className="panel"><div className="panel-title"><div><span>Schedule</span><h2>Class Routine</h2></div></div><DataTable columns={[{ key: 'day_of_week', label: 'Day' }, { key: 'period_no', label: 'Period' }, { key: 'start_time', label: 'Start' }, { key: 'end_time', label: 'End' }, { key: 'subject_id', label: 'Subject ID' }, { key: 'room', label: 'Room' }]} rows={data.routines} /></section>
    </>
  )
}
