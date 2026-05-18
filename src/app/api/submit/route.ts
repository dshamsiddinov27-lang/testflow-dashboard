// POST /api/submit — Komanda yangi test case yuboradi
import { NextRequest, NextResponse } from 'next/server';
import { save } from '@/lib/db';
import { generatePlaywrightCode, generateFileName } from '@/lib/codegen';
import { TestCase, TestCaseInput } from '@/lib/types';
import { randomUUID } from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body: TestCaseInput = await req.json();

    if (!body.featureName || !body.pageUrl || !body.steps?.length) {
      return NextResponse.json({ error: 'featureName, pageUrl, steps majburiy' }, { status: 400 });
    }

    const now = new Date().toISOString();
    const tc: TestCase = {
      ...body,
      id: randomUUID(),
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };

    // Playwright kodi darhol generatsiya qilinadi
    tc.generatedCode = generatePlaywrightCode(tc);
    save(tc);

    return NextResponse.json({
      success: true,
      id: tc.id,
      message: 'Test case qabul qilindi. Review kutilmoqda.',
      reviewUrl: `/review/${tc.id}`,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function GET() {
  const { getAll } = await import('@/lib/db');
  return NextResponse.json(getAll());
}
