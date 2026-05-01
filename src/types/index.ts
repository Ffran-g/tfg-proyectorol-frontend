export type Role = 'ADMIN' | 'USER';
export type Language = 'ES' | 'EN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  language: Language;
}

export interface Character {
  id: string;
  name: string;
  userId: string;
  gameSystemId: string;
  gameSystem: { name: string; slug: string };
  data: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface GameSystem {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Manual {
  id: string;
  title: string;
  filename: string;
  gameSystemId: string;
  gameSystem: { name: string; slug: string };
  processedAt: string | null;
  createdAt: string;
}

export interface AppSetting {
  key: string;
  value: string;
}

export interface TemplateField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'textarea';
  options?: string[];
  required?: boolean;
}

export interface CharacterTemplate {
  fields: TemplateField[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
