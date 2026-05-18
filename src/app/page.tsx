import { getAll } from '@/lib/db';

const STATUS_STYLE: Record<string, string> = {
  pending:  'bg-yellow-100 text-yellow-800',
  approved: 'bg-blue-100 text-blue-800',
  rejected: 'bg-red-100 text-red-800',
  pushed:   'bg-green-100 text-green-800',
};

const STATUS_LABEL: Record<string, string> = {
  pending:  '⏳ Kutilmoqda',
  approved: '✅ Tasdiqlangan',
  rejected: '❌ Rad etilgan',
  pushed:   '🚀 GitHub ga yuborilgan',
};

const PRIORITY_STYLE: Record<string, string> = {
  high:   'text-red-600 font-semibold',
  medium: 'text-yellow-600',
  low:    'text-gray-500',
};

export default function DashboardPage() {
  const all = getAll();
  const counts = {
    total:    all.length,
    pending:  all.filter(t => t.status === 'pending').length,
    approved: all.filter(t => t.status === 'approved').length,
    pushed:   all.filter(t => t.status === 'pushed').length,
    rejected: all.filter(t => t.status === 'rejected').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">📋 Test Cases Dashboard</h1>
        <a href="/submit"
           className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
          + Yangi Test Case
        </a>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        {[
          { label: 'Jami',        value: counts.total,    color: 'bg-gray-100' },
          { label: 'Kutilmoqda',  value: counts.pending,  color: 'bg-yellow-100' },
          { label: 'Tasdiqlangan',value: counts.approved, color: 'bg-blue-100' },
          { label: 'GitHub',      value: counts.pushed,   color: 'bg-green-100' },
          { label: 'Rad etilgan', value: counts.rejected, color: 'bg-red-100' },
        ].map(s => (
          <div key={s.label} className={`${s.color} rounded-xl p-4 text-center`}>
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-xs text-gray-600 mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      {all.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">📭</div>
          <div>Hali test case yo'q. <a href="/submit" className="text-indigo-600 underline">Birinchisini qo'shing</a></div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-4 py-3 text-left">Feature</th>
                <th className="px-4 py-3 text-left">Sahifa</th>
                <th className="px-4 py-3 text-left">User</th>
                <th className="px-4 py-3 text-left">Muhimlik</th>
                <th className="px-4 py-3 text-left">Yuborgan</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {all.map(tc => (
                <tr key={tc.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-800">{tc.featureName}</td>
                  <td className="px-4 py-3 text-gray-600">{tc.pageName}</td>
                  <td className="px-4 py-3 text-gray-500">{tc.userType}</td>
                  <td className={`px-4 py-3 text-xs ${PRIORITY_STYLE[tc.priority]}`}>
                    {tc.priority.toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-gray-500">{tc.submittedBy}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLE[tc.status]}`}>
                      {STATUS_LABEL[tc.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <a href={`/review/${tc.id}`}
                       className="text-indigo-600 hover:underline text-xs font-medium">
                      Ko'rish →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
