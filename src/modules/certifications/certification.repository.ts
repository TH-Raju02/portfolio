import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { CertificationModel } from './certification.model';
import type { CertificationData, CertificationItem } from './certification.schema';

export const certificationRepository = createCollectionRepository<CertificationData, CertificationItem>(CertificationModel);
