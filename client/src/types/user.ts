import type { Currency } from './subscription';

export interface UserSettings {
  currency: Currency;
  monthlyBudget: number;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  settings: UserSettings;
  providers: string[];

  // Optional compatibility fields.
  id?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProfilePatch {
  name?: string;
  settings?: Partial<UserSettings>;
}