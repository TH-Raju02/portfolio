import { createCollectionRepository } from '@/lib/crud/collection-repository';
import { SocialLinkModel } from './social.model';
import type { SocialLinkData, SocialLinkItem } from './social.schema';

export const socialRepository = createCollectionRepository<SocialLinkData, SocialLinkItem>(SocialLinkModel);
