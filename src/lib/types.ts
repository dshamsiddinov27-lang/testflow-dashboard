// ================================================
// GLOBAL TYPES
// ================================================

export type TestStatus = 'pending' | 'approved' | 'rejected' | 'pushed';

export interface TestStep {
  action: 'click' | 'fill' | 'navigate' | 'assert' | 'wait' | 'select';
  target: string;       // Selector yoki URL
  value?: string;       // Fill uchun qiymat
  description: string;  // Odam o'qiy oladigan tavsif
}

export interface TestCaseInput {
  // Komanda tomonidan kiritiladigan ma'lumotlar
  projectName: string;
  pageUrl: string;
  pageName: string;
  userType: 'registered' | 'guest' | 'new_user';
  featureName: string;
  description: string;
  preconditions: string;
  steps: TestStep[];
  expectedResult: string;
  priority: 'high' | 'medium' | 'low';
  submittedBy: string;
}

export interface TestCase extends TestCaseInput {
  id: string;
  status: TestStatus;
  createdAt: string;
  updatedAt: string;
  generatedCode?: string;
  reviewNote?: string;
}
