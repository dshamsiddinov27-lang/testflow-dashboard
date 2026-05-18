// PATCH /api/review — Approve yoki Reject
import { NextRequest, NextResponse } from 'next/server';
import { getById, save } from '@/lib/db';
import { pushToGitHub } from '@/lib/github';
import { generateFileName } from '@/lib/codegen';

export async function PATCH(req: NextRequest) {
  try {
    const { id, action, note } = await req.json();
    // action: 'approve' | 'reject'

    if (!id || !action) {
      return NextResponse.json({ error: 'id va action majburiy' }, { status: 400 });
    }

    const tc = getById(id);
    if (!tc) return NextResponse.json({ error: 'Test case topilmadi' }, { status: 404 });

    if (action === 'reject') {
      tc.status = 'rejected';
      tc.reviewNote = note ?? 'Rad etildi';
      tc.updatedAt = new Date().toISOString();
      save(tc);
      return NextResponse.json({ success: true, status: 'rejected' });
    }

    if (action === 'approve') {
      // GitHub ga push
      const fileName = generateFileName(tc);
      const result = await pushToGitHub(
        fileName,
        tc.generatedCode ?? '',
        `✅ TestFlow: ${tc.featureName} [${tc.pageName}] by ${tc.submittedBy}`
      );

      if (!result.success) {
        // GitHub env sozlanmagan bo'lsa — faqat status o'zgaradi
        tc.status = 'approved';
        tc.reviewNote = `GitHub push amalga oshmadi: ${result.error}`;
      } else {
        tc.status = 'pushed';
        tc.reviewNote = `GitHub: ${result.url}`;
      }

      tc.updatedAt = new Date().toISOString();
      save(tc);

      return NextResponse.json({
        success: true,
        status: tc.status,
        githubUrl: result.url,
        note: tc.reviewNote,
      });
    }

    return NextResponse.json({ error: 'action approve yoki reject bo\'lishi kerak' }, { status: 400 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
