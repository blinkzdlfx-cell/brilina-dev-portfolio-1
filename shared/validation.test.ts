import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contactSubmissionSchema,
  isSafeHttpOrRelativeUrl,
  normalizeSlug,
  projectInputSchema,
} from './validation';

test('normalizeSlug produces URL-safe lowercase slugs', () => {
  assert.equal(normalizeSlug('Beulah Foods E-Commerce!'), 'beulah-foods-e-commerce');
  assert.equal(normalizeSlug('  NELPRITAD CLIENTS  '), 'nelpritad-clients');
});

test('isSafeHttpOrRelativeUrl blocks XSS schemes and allows safe URLs', () => {
  assert.equal(isSafeHttpOrRelativeUrl('https://brilina.dev/projects'), true);
  assert.equal(isSafeHttpOrRelativeUrl('http://localhost:3000/contact'), true);
  assert.equal(isSafeHttpOrRelativeUrl('/projects/beulah-foods'), true);
  assert.equal(isSafeHttpOrRelativeUrl(''), true);
  assert.equal(isSafeHttpOrRelativeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpOrRelativeUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isSafeHttpOrRelativeUrl('//evil.example.com'), false);
});

test('contactSubmissionSchema enforces field lengths and email validity', () => {
  const valid = contactSubmissionSchema.safeParse({
    senderName: 'Ada Lovelace',
    senderEmail: 'ada@example.com',
    subject: 'Website build inquiry',
    message: 'Looking to collaborate on a full-stack web application next quarter.',
    website: '',
  });
  assert.equal(valid.success, true);

  const invalidEmail = contactSubmissionSchema.safeParse({
    senderName: 'Ada',
    senderEmail: 'not-an-email',
    subject: 'Hi',
    message: 'Too short',
  });
  assert.equal(invalidEmail.success, false);
});

test('projectInputSchema rejects unsafe URLs', () => {
  const result = projectInputSchema.safeParse({
    title: 'Sample',
    slug: 'sample',
    shortDescription: 'Valid description for project',
    category: 'Web Application',
    liveUrl: 'javascript:alert(1)',
  });
  assert.equal(result.success, false);
});
