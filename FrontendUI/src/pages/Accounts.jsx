import { useEffect, useState } from 'react'
import { accountsApi } from '../api/accounts'
import PageHeader from '../components/PageHeader'
import DataTable from '../components/DataTable'
import Loading from '../components/Loading'

export default function Accounts() {
  const [data, setData] = useState({ ledger: [], dayBook: [] })
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    Promise.all([accountsApi.ledger(), accountsApi.dayBook()])
      .then(([ledger, dayBook]) => setData({ ledger, dayBook }))
      .finally(() => setLoading(false))
  }, [])
  return (
    <>
      <PageHeader eyebrow="Accounts" title="Accounts & Day Book" description="Ledger accounts and recorded financial transactions." />
      <div className="two-column">
        <section className="panel"><div className="panel-title"><div><span>Ledger</span><h2>Accounts</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'name', label: 'Account' }, { key: 'account_type', label: 'Type' }, { key: 'current_balance', label: 'Balance' }]} rows={data.ledger} />}</section>
        <section className="panel"><div className="panel-title"><div><span>Transactions</span><h2>Day Book</h2></div></div>{loading ? <Loading /> : <DataTable columns={[{ key: 'voucher_no', label: 'Voucher' }, { key: 'entry_type', label: 'Type' }, { key: 'debit_amount', label: 'Debit' }, { key: 'credit_amount', label: 'Credit' }]} rows={data.dayBook} />}</section>
      </div>
    </>
  )
}
