import { initialContacts } from "@/lib/mockData";

export default function ContactsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Contacts Directory (Many-to-Many)</h1>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Job Title</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Associated Companies</th>
            </tr>
          </thead>
          <tbody>
            {initialContacts.map((c) => (
              <tr key={c.id} className="border-b border-slate-100">
                <td className="p-3 font-semibold">{c.firstName} {c.lastName}</td>
                <td className="p-3">{c.jobTitle}</td>
                <td className="p-3 text-xs text-slate-600">{c.email} • {c.phone}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-1">
                    {c.companies.map((comp) => (
                      <span key={comp} className="text-xs bg-slate-100 px-2 py-0.5 rounded">
                        {comp}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}