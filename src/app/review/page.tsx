import { getAll } from '@/lib/db';
import Link from 'next/link';

const STATUS_STYLE: Record<string, string> = {
  pending:  'bg-yellow-100 text-yellow-800 border-yellow-200',
  approved: 'bg-blue-100 text-blue-800 border-blue-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  pushed:   'bg-green-100 text-green-800 border-green-200',
};

export default function ReviewListPage() {
  const pending = getAll().filter(t => t.status === 'pending');
  const others  = getAll().filter(t => t.status !== 'pending');

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">🔍 Review — Test Cases</h1>

      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-yellow-700 uppercase mb-3">
            ⏳ Ko'rib chiqish kutilmoqda ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map(tc => (
              <Link key={tc.id} href={`/review/${tc.id}`}
                className="block bg-white border-l-4 border-yellow-400 rounded-xl shadow-sm p-4 hover:shadow-md transition">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-semibold text-gray-800">{tc.featureName}</div>
                    <div className="text-sm text-gray-500 mt-0.5">{tc.pageName} · {tc.userType} · {tc.submittedBy}</div>
                    <div className="text-xs text-gray-400 mt-1">{tc.description}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border font-medium ${tc.priority === 'high' ? 'bg-red-50 border-red-200 text-red-700' : tc.priority === 'medium' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
                    {tc.priority.toUpperCase()}
                  </span>
                </div>
                <div className="mt-2 text-xs text-indigo-600 font-medium">Review qilish →</div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {others.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">Ko'rib chiqilganlar</h2>
          <div className="space-y-2">
            {others.map(tc => (
              <Link key={tc.id} href={`/review/${tc.id}`}
                className="flex items-center justify-between bg-white rounded-lg shadow-sm px-4 py-3 hover:shadow transition">
                <div>
                  <span className="font-medium text-gray-700 text-sm">{tc.featureName}</span>
                  <span className="text-gray-400 text-xs ml-2">· {tc.pageName}</span>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full border ${STATUS_STYLE[tc.status]}`}>
                  {tc.status}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {pending.length === 0 && others.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🎉</div>
          <div>Barcha test caselar ko'rib chiqildi!</div>
        </div>
      )}
    </div>
  );
}
