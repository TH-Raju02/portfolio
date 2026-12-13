import { z } from 'zod';
import { collectionBase, longText, monthString, optionalImage, requiredText, safeUrl, shortText } from '@/lib/validation/common';
import type { BaseItem } from '@/lib/crud/collection-repository';

export const CertificationSchema = z.object({
  name: requiredText(160, 'Certification name'),
  issuer: requiredText(160, 'Issuing organisation'),
  issueDate: monthString.default(''),
  credentialId: shortText(120).default(''),
  description: longText(1000).default(''),
  image: optionalImage,
  verifyUrl: safeUrl.default(''),
  ...collectionBase,
});

export type CertificationInput = z.input<typeof CertificationSchema>;
export type CertificationData = z.output<typeof CertificationSchema>;
export type CertificationItem = CertificationData & BaseItem;
