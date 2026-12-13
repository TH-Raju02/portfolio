import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { ServiceModel } from './service.model';
import type { ServiceData, ServiceItem } from './service.schema';

export const serviceRepository = createCollectionRepository<ServiceData, ServiceItem>(ServiceModel);
