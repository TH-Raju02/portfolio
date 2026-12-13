import { describe, expect, it } from 'vitest';
import { imageUrl, safeUrl } from '@/lib/validation/common';
import { ChangePasswordSchema, LoginSchema, passwordPolicy } from '@/modules/auth/auth.schema';
import { ContactSchema } from '@/modules/contact/contact.schema';
import { ExperienceSchema } from '@/modules/experience/experience.schema';
import { ProfileSchema } from '@/modules/profile/profile.schema';
import { ProjectSchema } from '@/modules/projects/project.schema';
import { SectionsUpdateSchema } from '@/modules/settings/settings.schema';

describe('URLs', () => {
  it('only allows http(s) links', () => {
    for (const bad of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<script>', 'vbscript:x', 'not a url']) expect(safeUrl.safeParse(bad).success).toBe(false);
    for (const good of ['https://github.com/TH-Raju', 'http://example.com', '']) expect(safeUrl.safeParse(good).success).toBe(true);
  });
  it('image URLs allow only internal media/static paths or http(s)', () => {
    expect(imageUrl.safeParse('/api/media/0123456789abcdef01234567').success).toBe(true);
    expect(imageUrl.safeParse('/images/profile.jpg').success).toBe(true);
    expect(imageUrl.safeParse('/api/admin/upload').success).toBe(false);
    expect(imageUrl.safeParse('javascript:alert(1)').success).toBe(false);
  });
});

describe('auth schemas', () => {
  it('enforces the password policy', () => {
    for (const bad of ['short1!A', 'alllowercase123!', 'ALLUPPERCASE123!', 'NoDigitsHere!!', 'NoSymbols12345']) expect(passwordPolicy.safeParse(bad).success).toBe(false);
    expect(passwordPolicy.safeParse('Correct-Horse-9!').success).toBe(true);
  });
  it('normalises login email and rejects operator objects', () => {
    expect(LoginSchema.parse({ email: ' Owner@Example.com ', password: 'x' }).email).toBe('owner@example.com');
    expect(LoginSchema.safeParse({ email: { $ne: '' }, password: 'x' }).success).toBe(false);
  });
  it('requires matching confirmation and a different new password', () => {
    expect(ChangePasswordSchema.safeParse({ currentPassword: 'Old-Password-1!', newPassword: 'New-Password-1!', confirmPassword: 'Other-Password-1!' }).success).toBe(false);
    expect(ChangePasswordSchema.safeParse({ currentPassword: 'Same-Password-1!', newPassword: 'Same-Password-1!', confirmPassword: 'Same-Password-1!' }).success).toBe(false);
  });
});

describe('content schemas', () => {
  it('strips unknown fields (mass-assignment protection)', () => {
    const p = ContactSchema.parse({ name: 'Visitor', email: 'v@example.com', message: 'Hello there, nice site!', read: true, isAdmin: true });
    expect(p).not.toHaveProperty('read');
    expect(p).not.toHaveProperty('isAdmin');
  });
  it('validates WhatsApp number format', () => {
    expect(ProfileSchema.safeParse({ name: 'A', headline: 'B', whatsapp: { number: '+8801841553543' } }).success).toBe(true);
    expect(ProfileSchema.safeParse({ name: 'A', headline: 'B', whatsapp: { number: 'call me' } }).success).toBe(false);
  });
  it('requires a role and a sane date range in experience', () => {
    expect(ExperienceSchema.safeParse({ company: 'X', roles: [] }).success).toBe(false);
    expect(ExperienceSchema.safeParse({ company: 'X', roles: [{ title: 'Dev', start: '2025-05', end: '2024-01' }] }).success).toBe(false);
    expect(ExperienceSchema.safeParse({ company: 'X', roles: [{ title: 'Dev', start: '2024-02', current: true }] }).success).toBe(true);
  });
  it('restricts project slugs', () => {
    const base = { name: 'P', summary: 'S', category: 'Web' };
    expect(ProjectSchema.safeParse({ ...base, slug: 'my-project-2' }).success).toBe(true);
    for (const slug of ['../etc', 'Has Spaces', 'UPPER', '-lead']) expect(ProjectSchema.safeParse({ ...base, slug }).success).toBe(false);
  });
  it('only accepts registered section keys, once each', () => {
    expect(SectionsUpdateSchema.safeParse([{ key: 'about', enabled: true, order: 0 }]).success).toBe(true);
    expect(SectionsUpdateSchema.safeParse([{ key: 'evil', enabled: true, order: 0 }]).success).toBe(false);
    expect(SectionsUpdateSchema.safeParse([{ key: 'about', enabled: true, order: 0 }, { key: 'about', enabled: false, order: 1 }]).success).toBe(false);
  });
});
