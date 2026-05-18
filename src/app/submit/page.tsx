'use client';

import { useState } from 'react';
import { TestStep } from '@/lib/types';

const ACTIONS = ['click', 'fill', 'navigate', 'assert', 'wait', 'select'];

const emptyStep = (): TestStep => ({
  action: 'click',
  target: '',
  value: '',
  description: '',
});

export default function SubmitPage() {
  const [form, setForm] = useState({
    projectName: 'Ice City',
    pageUrl: 'https://ice-city.uz/',
    pageName: '',
    userType: 'registered',
    featureName: '',
    description: '',
    preconditions: 'Foydalanuvchi tizimga kirgan',
    expectedResult: '',
    priority: 'medium',
    submittedBy: '',
  });
  const [steps, setSteps] = useState<TestStep[]>([emptyStep()]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: boolean; id?: string; error?: string } | null>(null);

  const updateStep = (i: number, field: keyof TestStep, value: string) => {
    setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
  };

  const addStep = () => setSteps(p => [...p, emptyStep()]);
  const removeStep = (i: number) => setSteps(p => p.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, steps }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ success: false, error: 'Server xatosi' });
    } finally {
      setLoading(false);
    }
  };

  if (result?.success) return (
    <div className="max-w-lg mx-auto text-center py-16">
      <div className="text-5xl mb-4">✅</div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Yuborildi!</h2>
      <p className="text-gray-500 mb-6">Test case review uchun yuborildi. ID: <code className="bg-gray-100 px-1 rounded">{result.id}</code></p>
      <div className="flex gap-3 justify-center">
        <a href={`/review/${result.id}`} className="bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700">Review ko'rish</a>
        <button onClick={() => { setResult(null); setSteps([emptyStep()]); }} className="border px-5 py-2 rounded-lg hover:bg-gray-50">Yana yuborish</button>
      </div>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">📝 Yangi Test Case Yuborish</h1>
      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Asosiy ma'lumotlar */}
        <div className="bg-white rounded-xl shadow p-6 space-y-4">
          <h2 className="font-semibold text-gray-700 border-b pb-2">Asosiy ma'lumotlar</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Sahifa nomi *</label>
              <input required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Login, Home, Cart..."
                value={form.pageName} onChange={e => setForm(p => ({ ...p, pageName: e.target.value }))} />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Sahifa URL *</label>
              <input required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="https://ice-city.uz/cart"
                value={form.pageUrl} onChange={e => setForm(p => ({ ...p, pageUrl: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Feature nomi *</label>
            <input required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Savatga mahsulot qo'shish"
              value={form.featureName} onChange={e => setForm(p => ({ ...p, featureName: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Tavsif *</label>
            <textarea required rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Bu test nima tekshiradi?"
              value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Foydalanuvchi turi</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.userType} onChange={e => setForm(p => ({ ...p, userType: e.target.value }))}>
                <option value="registered">Ro'yxatdan o'tgan</option>
                <option value="guest">Mehmon</option>
                <option value="new_user">Yangi foydalanuvchi</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Muhimlik</label>
              <select className="w-full border rounded-lg px-3 py-2 text-sm"
                value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                <option value="high">🔴 Yuqori</option>
                <option value="medium">🟡 O'rta</option>
                <option value="low">⚪ Past</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Yuboruvchi ismi *</label>
              <input required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Ali Valiyev"
                value={form.submittedBy} onChange={e => setForm(p => ({ ...p, submittedBy: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Shart (Precondition)</label>
            <input className="w-full border rounded-lg px-3 py-2 text-sm"
              value={form.preconditions} onChange={e => setForm(p => ({ ...p, preconditions: e.target.value }))} />
          </div>
          <div>
            <label className="block text-xs text-gray-500 mb-1">Kutilgan natija *</label>
            <input required className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Mahsulot savatga qo'shiladi va counter +1 bo'ladi"
              value={form.expectedResult} onChange={e => setForm(p => ({ ...p, expectedResult: e.target.value }))} />
          </div>
        </div>

        {/* Qadamlar */}
        <div className="bg-white rounded-xl shadow p-6 space-y-3">
          <div className="flex justify-between items-center border-b pb-2">
            <h2 className="font-semibold text-gray-700">Test qadamlari</h2>
            <button type="button" onClick={addStep}
              className="text-xs text-indigo-600 hover:underline">+ Qadam qo'shish</button>
          </div>
          {steps.map((step, i) => (
            <div key={i} className="border rounded-lg p-3 bg-gray-50 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-mono w-6">{i + 1}.</span>
                <select className="border rounded px-2 py-1 text-sm bg-white"
                  value={step.action} onChange={e => updateStep(i, 'action', e.target.value)}>
                  {ACTIONS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <input className="flex-1 border rounded px-2 py-1 text-sm bg-white" placeholder="Selector yoki URL"
                  value={step.target} onChange={e => updateStep(i, 'target', e.target.value)} />
                {(step.action === 'fill' || step.action === 'assert' || step.action === 'wait' || step.action === 'select') && (
                  <input className="w-32 border rounded px-2 py-1 text-sm bg-white" placeholder="Qiymat"
                    value={step.value} onChange={e => updateStep(i, 'value', e.target.value)} />
                )}
                <button type="button" onClick={() => removeStep(i)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
              </div>
              <input className="w-full border rounded px-2 py-1 text-xs bg-white" placeholder="Qadam tavsifi (odam o'qiy oladigan)"
                value={step.description} onChange={e => updateStep(i, 'description', e.target.value)} />
            </div>
          ))}
        </div>

        {result?.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">❌ {result.error}</div>
        )}

        <button type="submit" disabled={loading}
          className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition">
          {loading ? '⏳ Yuborilmoqda...' : '🚀 Test Case Yuborish'}
        </button>
      </form>
    </div>
  );
}
