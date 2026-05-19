import { create } from 'zustand';
import { IForm, IFormField } from '@/lib/models/Form';
import { IResponse } from '@/lib/models/Response';
import { IAnalyticsCache } from '@/lib/models/AnalyticsCache';

interface AuthState {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'instructor' | 'student';
    createdAt?: string;
  } | null;
  token: string | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  setAuth: (user: AuthState['user'], token: string | null) => void;
  logout: () => Promise<void>;
  checkSession: () => Promise<void>;
}

interface BuilderState {
  activeForm: Partial<IForm> | null;
  isSaving: boolean;
  saveError: string | null;
  setActiveForm: (form: Partial<IForm> | null) => void;
  updateFormMetadata: (fields: Partial<IForm>) => void;
  addField: (type: IFormField['type']) => void;
  updateField: (fieldId: string, updates: Partial<IFormField>) => void;
  deleteField: (fieldId: string) => void;
  duplicateField: (fieldId: string) => void;
  reorderFields: (startIndex: number, endIndex: number) => void;
  saveForm: () => Promise<boolean>;
  publishForm: (isPublished: boolean) => Promise<boolean>;
}

interface DashboardState {
  forms: IForm[];
  isFormsLoading: boolean;
  fetchForms: () => Promise<void>;
  createForm: (title: string, description?: string) => Promise<string | null>;
  deleteForm: (id: string) => Promise<boolean>;
  duplicateForm: (id: string) => Promise<string | null>;
}

interface AnalyticsState {
  analytics: IAnalyticsCache | null;
  responses: IResponse[];
  isAnalyticsLoading: boolean;
  isResponsesLoading: boolean;
  fetchAnalytics: (formId: string) => Promise<void>;
  fetchResponses: (formId: string) => Promise<void>;
}

export const useAppStore = create<AuthState & BuilderState & DashboardState & AnalyticsState>((set, get) => ({
  // --- Auth State ---
  user: null,
  token: null,
  isAuthenticated: false,
  isAuthLoading: true,

  setAuth: (user, token) => {
    set({ user, token, isAuthenticated: !!user });
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  },

  logout: async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout request failed', e);
    }
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  checkSession: async () => {
    set({ isAuthLoading: true });
    // Try localStorage token first
    const savedToken = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    try {
      const res = await fetch('/api/auth/me', {
        headers: savedToken ? { Authorization: `Bearer ${savedToken}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ user: data.user, token: savedToken || null, isAuthenticated: true });
      } else {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false });
      }
    } catch {
      set({ user: null, token: null, isAuthenticated: false });
    } finally {
      set({ isAuthLoading: false });
    }
  },

  // --- Builder State ---
  activeForm: null,
  isSaving: false,
  saveError: null,

  setActiveForm: (form) => set({ activeForm: form }),

  updateFormMetadata: (updates) => {
    const active = get().activeForm;
    if (!active) return;
    set({ activeForm: { ...active, ...updates } });
  },

  addField: (type) => {
    const active = get().activeForm;
    if (!active) return;

    const newField: IFormField = {
      id: `field_${Math.random().toString(36).substring(2, 11)}`,
      type,
      label: `New ${type.replace('_', ' ')} question`,
      required: false,
      placeholder: type.includes('text') ? 'Type a placeholder...' : undefined,
      options: ['multiple_choice', 'multi_select', 'dropdown'].includes(type)
        ? ['Option 1', 'Option 2', 'Option 3']
        : undefined,
      min: type === 'slider' ? 0 : undefined,
      max: type === 'slider' ? 10 : undefined,
      step: type === 'slider' ? 1 : undefined,
    };

    const currentFields = active.fields ? [...active.fields] : [];
    set({
      activeForm: {
        ...active,
        fields: [...currentFields, newField],
      },
    });
  },

  updateField: (fieldId, updates) => {
    const active = get().activeForm;
    if (!active || !active.fields) return;

    const updatedFields = active.fields.map((field) => {
      if (field.id === fieldId) {
        return { ...field, ...updates };
      }
      return field;
    });

    set({ activeForm: { ...active, fields: updatedFields } });
  },

  deleteField: (fieldId) => {
    const active = get().activeForm;
    if (!active || !active.fields) return;

    // Filter out field
    const updatedFields = active.fields.filter((field) => field.id !== fieldId);

    // Clean up conditional showIf rules referencing this deleted field
    const cleanedFields = updatedFields.map((field) => {
      if (field.showIf && field.showIf.fieldId === fieldId) {
        const rest = { ...field };
        delete rest.showIf;
        return rest as IFormField;
      }
      return field;
    });

    set({ activeForm: { ...active, fields: cleanedFields } });
  },

  duplicateField: (fieldId) => {
    const active = get().activeForm;
    if (!active || !active.fields) return;

    const index = active.fields.findIndex((f) => f.id === fieldId);
    if (index === -1) return;

    const fieldToDuplicate = active.fields[index];
    const duplicatedField: IFormField = {
      ...JSON.parse(JSON.stringify(fieldToDuplicate)),
      id: `field_${Math.random().toString(36).substring(2, 11)}`,
      label: `${fieldToDuplicate.label} (Copy)`,
    };

    const updatedFields = [...active.fields];
    updatedFields.splice(index + 1, 0, duplicatedField);

    set({ activeForm: { ...active, fields: updatedFields } });
  },

  reorderFields: (startIndex, endIndex) => {
    const active = get().activeForm;
    if (!active || !active.fields) return;

    const updatedFields = [...active.fields];
    const [removed] = updatedFields.splice(startIndex, 1);
    updatedFields.splice(endIndex, 0, removed);

    set({ activeForm: { ...active, fields: updatedFields } });
  },

  saveForm: async () => {
    const active = get().activeForm;
    const token = get().token;
    if (!active || !active._id) return false;

    set({ isSaving: true, saveError: null });
    try {
      const res = await fetch(`/api/forms/${active._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: active.title,
          description: active.description,
          fields: active.fields,
          theme: active.theme,
          isPublished: active.isPublished,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        set({ activeForm: data.form });
        return true;
      } else {
        set({ saveError: data.error || 'Failed to save form' });
        return false;
      }
    } catch {
      set({ saveError: 'Network error saving form' });
      return false;
    } finally {
      set({ isSaving: false });
    }
  },

  publishForm: async (isPublished) => {
    const active = get().activeForm;
    const token = get().token;
    if (!active || !active._id) return false;

    try {
      const res = await fetch(`/api/forms/${active._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ isPublished }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        set({ activeForm: data.form });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  // --- Dashboard State ---
  forms: [],
  isFormsLoading: false,

  fetchForms: async () => {
    const token = get().token;
    set({ isFormsLoading: true });
    try {
      const res = await fetch('/api/forms', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ forms: data.forms });
      }
    } catch (e) {
      console.error('Fetch forms error:', e);
    } finally {
      set({ isFormsLoading: false });
    }
  },

  createForm: async (title, description = '') => {
    const token = get().token;
    try {
      const res = await fetch('/api/forms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ title, description }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Refresh forms list
        get().fetchForms();
        return data.form._id;
      }
      return null;
    } catch {
      return null;
    }
  },

  deleteForm: async (id) => {
    const token = get().token;
    try {
      const res = await fetch(`/api/forms/${id}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ forms: get().forms.filter((f) => f._id.toString() !== id) });
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  duplicateForm: async (id) => {
    const token = get().token;
    try {
      const res = await fetch(`/api/forms/${id}/duplicate`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        get().fetchForms();
        return data.form._id;
      }
      return null;
    } catch {
      return null;
    }
  },

  // --- Analytics State ---
  analytics: null,
  responses: [],
  isAnalyticsLoading: false,
  isResponsesLoading: false,

  fetchAnalytics: async (formId) => {
    const token = get().token;
    set({ isAnalyticsLoading: true });
    try {
      const res = await fetch(`/api/forms/${formId}/analytics`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ analytics: data.analytics });
      }
    } catch (e) {
      console.error('Fetch analytics error:', e);
    } finally {
      set({ isAnalyticsLoading: false });
    }
  },

  fetchResponses: async (formId) => {
    const token = get().token;
    set({ isResponsesLoading: true });
    try {
      const res = await fetch(`/api/forms/${formId}/responses`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.success) {
        set({ responses: data.responses });
      }
    } catch (e) {
      console.error('Fetch responses error:', e);
    } finally {
      set({ isResponsesLoading: false });
    }
  },
}));
