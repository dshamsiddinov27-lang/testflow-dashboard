'use client';

import { useEffect, useState } from 'react';
import { TestCase } from '@/lib/types';
import { useParams, useRouter } from 'next/navigation';

const STATUS_STYLE: Record<string, string> = {
  pending:  'bg-yellow-100 text-yellow-700',
  approved: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
  pushed:   'bg-green-100 text-green-700',
};

const ACTION_COLOR: Record<string, string> = {
  click:    'bg-blue-100 text-blue-700',
  fill:     'bg-purple-100 text-purple-700',
  navigate: 'bg-gray-100 text-gray-700',
  assert:   'bg-green-100 text-green-700',
  wait:     'bg-yellow-100 text-yellow-700',
  select:   'bg-orange-100 text-orange-700',
};

export default function ReviewDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tc, setTc] = useState<TestCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ success: boolean; githubUrl?: string; error?: string } | null>(null);
  const [tab, setTab] = useState<'info' | 'code'>('info');

  useEffect(() => {
    fetch('/api/submit')
      .then(r => r.json())
      .then((all: TestCase[]) => {
        const found = all.find(t => t.id === id);
        setTc(found ?? null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const doAction = async (action: 'approve' | 'reject') => {
    setActionLoading(true);
    setResult(null);
    const res = await fetch('/api/review', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, note }),
    });
    const data = await res.json();
    setResult(data);
    setActionLoading(false);
    if (data.success) {
      setTc(prev => prev ? { ...prev, status: action === 'approve' ? (data.githubUrl ? 'pushed' : 'approved') : 'rejected' } : null);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-400">Yuklanmoqda...</div>;
  if (!tc) return <div className="text-center py-20 text-gray-400">Test case topilmadi.</div>;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <button onClick={() => router.back()} className="text-xs text-gray-400 hover:text-gray-600 mb-2 flex items-center gap-1">
            ← Orqaga
          </button>
          <h1 className="text-xl font-bold text-gray-800">{tc.featureName}</h1>
          <div className="text-sm text-gray-500 mt-1">{tc.pageName} · {tc.pageUrl}</div>
        </div>
        <span className={`text-xs px-3 py-1.5 rounded-full font-medium ${STATUS_STYLE[tc.status]}`}>
          {tc.status.toUpperCase()}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4 border-b">
        {(['info', 'code'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition ${tab === t ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t === 'info' ? '📋 Test Case' : '💻 Playwright Kodi'}
          </button>
        ))}
      </div>

      {tab === 'info' && (
        <div className="space-y-4">
          {/* Meta */}
          <div className="bg-white rounded-xl shadow p-5 grid grid-cols-2 gap-4 text-sm">
            {[
              ['Foydalanuvchi', tc.userType],
              ['Muhimlik', tc.priority.toUpperCase()],
              ['Yuborgan', tc.submittedBy],
              ['Sana', new Date(tc.createdAt).toLocaleString('uz-UZ')],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-xs text-gray-400 mb-0.5">{k}</div>
                <div className="font-medium text-gray-800">{v}</div>
              </div>
            ))}
            <div className="col-span-2">
              <div className="text-xs text-gray-400 mb-0.5">Tavsif</div>
              <div className="text-gray-700">{tc.description}</div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-gray-400 mb-0.5">Shart (Precondition)</div>
              <div className="text-gray-700">{tc.preconditions}</div>
            </div>
            <div className="col-span-2">
              <div className="text-xs text-gray-400 mb-0.5">Kutilgan natija</div>
              <div className="text-gray-700 font-medium">{tc.expectedResult}</div>
            </div>
          </div>

          {/* Steps */}
          <div className="bg-white rounded-xl shadow p-5">
            <h2 className="font-semibold text-gray-700 mb-3 text-sm">Test qadamlari ({tc.steps.length} ta)</h2>
            <div className="space-y-2">
              {tc.steps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 border rounded-lg p-3">
                  <span className="text-xs text-gray-400 font-mono mt-0.5 w-5">{i + 1}</span>
                  <span className={`text-xs px-2 py-0.5 rounded font-medium shrink-0 ${ACTION_COLOR[step.action] ?? 'bg-gray-100 text-gray-600'}`}>
                    {step.action}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium text-gray-700">{step.description}</div>
                    <div className="text-xs text-gray-400 mt-0.5 truncate font-mono">{step.target}{step.value ? ` → "${step.value}"` : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'code' && (
        <div className="bg-gray-900 rounded-xl shadow overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-gray-800">
            <span className="text-xs text-gray-400 font-mono">playwright · typescript</span>
            <button onClick={() => navigator.clipboard.writeText(tc.generatedCode ?? '')}
              className="text-xs text-gray-400 hover:text-white transition">📋 Kopiyalash</button>
          </div>
          <pre className="text-green-300 text-xs p-5 overflow-x-auto leading-relaxed font-mono whitespace-pre-wrap">
            {tc.generatedCode ?? '// Kod hali generatsiya qilinmagan'}
          </pre>
        </div>
      )}

      {/* Review actions */}
      {tc.status === 'pending' && (
        <div className="bg-white rounded-xl shadow p-5 mt-4 space-y-3">
          <h2 className="font-semibold text-gray-700 text-sm">🔍 Review Qarori</h2>
          <textarea rows={2} placeholder="Izoh (ixtiyoriy)..." className="w-full border rounded-lg px-3 py-2 text-sm"
            value={note} onChange={e => setNote(e.target.value)} />
          <div className="flex gap-3">
            <button onClick={() => doAction('approve')} disabled={actionLoading}
              className="flex-1 bg-green-600 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-green-700 disabled:opacity-50 transition">
              {actionLoading ? '⏳...' : '✅ Approve — GitHub ga yuborish'}
            </button>
            <button onClick={() => doAction('reject')} disabled={actionLoading}
              className="flex-1 bg-red-100 text-red-700 py-2.5 rounded-lg font-semibold text-sm hover:bg-red-200 disabled:opacity-50 transition">
              {actionLoading ? '⏳...' : '❌ Reject'}
            </button>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div className={`mt-4 rounded-xl p-4 text-sm ${result.success ? 'bg-green-50 border border-green-200 text-green-800' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          {result.success ? (
            <>
              ✅ Muvaffaqiyatli!
              {result.githubUrl && (
                <div className="mt-2">
                  🔗 GitHub: <a href={result.githubUrl} target="_blank" rel="noopener noreferrer"
                    className="underline break-all">{result.githubUrl}</a>
                </div>
              )}
            </>
          ) : `❌ Xato: ${result.error}`}
        </div>
      )}

      {/* Already reviewed */}
      {tc.status !== 'pending' && tc.reviewNote && (
        <div className="mt-4 bg-gray-50 border rounded-xl p-4 text-sm text-gray-600">
          <span className="font-medium">Izoh:</span> {tc.reviewNote}
        </div>
      )}
    </div>
  );
}
