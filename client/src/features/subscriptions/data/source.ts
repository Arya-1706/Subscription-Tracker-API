import type {
  Subscription,
  CreateSubscriptionData,
  UpdateSubscriptionData,
} from '../../../types/subscription';

import type { User, ProfilePatch } from '../../../types/user';

export type SubscriptionInput = CreateSubscriptionData;

export interface DataSource {
  list(): Promise<Subscription[]>;

  create(input: SubscriptionInput): Promise<Subscription>;

  update(
    id: string,
    patch: UpdateSubscriptionData,
  ): Promise<Subscription>;

  cancel(id: string): Promise<Subscription>;

  remove(id: string): Promise<void>;

  profile(): Promise<User>;

  updateProfile(patch: ProfilePatch): Promise<User>;
}