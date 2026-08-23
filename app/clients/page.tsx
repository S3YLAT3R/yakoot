import { createClient } from '@/lib/supabase/server'
import { requireSession } from '@/lib/auth/session'
import type { ClientRow } from '@/lib/types/database'

export const dynamic = 'force-dynamic'

const STATUS_STYLES: Record<ClientRow['status'], string> = {
  prospect: 'bg-amber-100 text-amber-800',
  active: 'bg-emerald-100 text-emerald-800',
  paused: 'bg-slate-200 text-slate-700',
  offboarded: 'bg-slate-100 text-slate-500',
}

export default async function ClientsPage() {
  const session = await requireSession()
  const supabase = await createClient()

  // No `.eq('org_id', ...)` here, deliberately. The query is unfiltered and
  // row-level security scopes it to the caller's orgs. Adding a filter would
  // hide the fact that the database is what enforces isolation, and would rot
  // the moment somebody forgot it on a new query.
  const { data, error } = await supabase
    .from('clients')
    .select('id, legal_name, trading_name, primary_domain, status, reporting_day, org_id')
    .order('legal_name', { ascending: true })

  if (error) {
    throw new Error(`Could not load clients: ${error.message}`)
  }

  const clients = data ?? []

  return (
    <main className="mx-auto max-w-5xl p-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="mt-1 text-sm text-slate-500">
            {session.activeOrg
              ? `${session.activeOrg.orgName} · signed in as ${session.email} (${session.activeOrg.role})`
              : `Signed in as ${session.email}`}
          </p>
        </div>
        <form action="/auth/sign-out" method="post">
          <button
            type="submit"
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-white"
          >
            Sign out
          </button>
        </form>
      </header>

      {session.orgs.length === 0 ? (
        <Empty
          title="No organisation yet"
          body="This account is not a member of any organisation, so there is nothing to show."
        />
      ) : clients.length === 0 ? (
        <Empty
          title="No clients yet"
          body="Clients added to this organisation will appear here."
        />
      ) : (
        <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Client</th>
                <th scope="col" className="px-4 py-3 font-medium">Domain</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium">Reporting day</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {clients.map((client) => (
                <tr key={client.id}>
                  <td className="px-4 py-3">
                    <span className="font-medium">{client.trading_name ?? client.legal_name}</span>
                    {client.trading_name ? (
                      <span className="block text-xs text-slate-500">{client.legal_name}</span>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{client.primary_domain}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[client.status]}`}
                    >
                      {client.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{client.reporting_day}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{body}</p>
    </div>
  )
}
