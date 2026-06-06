import { create } from 'zustand';
import { auth } from '@mindstudio-ai/interface';
import { api } from '../lib/api';
import type { AppUser, ProjectSummary, FullPlan, Project, RegionalRates, ZoneType } from '../lib/types';

interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  caption?: string;
}

interface ProjectViewState {
  project: Project | null;
  plan: FullPlan | null;
  loading: boolean;
}

interface AppState {
  // Auth
  authReady: boolean;
  user: AppUser | null;
  projectCount: number;

  // Reference data
  regional: RegionalRates | null;

  // Dashboard data
  projects: ProjectSummary[];
  projectsLoaded: boolean;

  // Project view per id
  projectViews: Record<string, ProjectViewState>;

  // UI state
  toasts: ToastItem[];
  illuminatedZone: ZoneType | null;

  // ─── Actions ────────────────────────────────────────────────────────
  initialize: () => () => void;
  loadInitial: () => Promise<void>;
  loadProjects: () => Promise<void>;
  loadProject: (id: string) => Promise<void>;
  setIlluminatedZone: (zone: ZoneType | null) => void;

  createProject: (input: {
    name?: string;
    city: string;
    state: string;
    lotWidthFt: number;
    lotDepthFt: number;
    projectType: 'residential' | 'commercial' | 'mixed-use' | 'industrial' | 'educational';
    description: string;
  }) => Promise<string>;
  deleteProject: (id: string) => Promise<void>;
  duplicateProject: (id: string) => Promise<string>;
  setProjectShareEnabled: (id: string, enabled: boolean) => Promise<void>;
  updateProject: (id: string, updates: { name?: string; description?: string; lotWidthFt?: number; lotDepthFt?: number; city?: string; state?: string; projectType?: 'residential' | 'commercial' | 'mixed-use' | 'industrial' | 'educational' }) => Promise<void>;

  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;

  setUser: (user: AppUser | null) => void;
}

export const useStore = create<AppState>((set, get) => ({
  authReady: false,
  user: null,
  projectCount: 0,
  regional: null,
  projects: [],
  projectsLoaded: false,
  projectViews: {},
  toasts: [],
  illuminatedZone: null,

  initialize: () => {
    // Subscribe to auth state changes — fires immediately + on transitions
    const unsubscribe = auth.onAuthStateChanged((authUser) => {
      if (authUser) {
        // Auth user lacks our app fields (tier, displayName) — fetch full record
        get().loadInitial();
      } else {
        set({ authReady: true, user: null, projectCount: 0, projects: [], projectsLoaded: false, projectViews: {} });
      }
    });
    return unsubscribe;
  },

  loadInitial: async () => {
    try {
      const [{ user, projectCount }, regional] = await Promise.all([
        api.getCurrentUser(),
        api.getRegionalRates(),
      ]);
      set({ user, projectCount, regional, authReady: true });
      // Fetch projects in background
      if (user) {
        get().loadProjects();
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
      set({ authReady: true });
    }
  },

  loadProjects: async () => {
    try {
      const { projects } = await api.listProjects();
      set({ projects, projectsLoaded: true, projectCount: projects.length });
    } catch (err) {
      console.error('Failed to load projects:', err);
      set({ projectsLoaded: true });
    }
  },

  loadProject: async (id: string) => {
    set((state) => ({
      projectViews: {
        ...state.projectViews,
        [id]: { ...(state.projectViews[id] ?? { project: null, plan: null }), loading: true },
      },
    }));
    try {
      const { project, plan } = await api.getProject({ projectId: id });
      set((state) => ({
        projectViews: {
          ...state.projectViews,
          [id]: { project, plan, loading: false },
        },
      }));
    } catch (err) {
      console.error('Failed to load project:', err);
      set((state) => ({
        projectViews: {
          ...state.projectViews,
          [id]: { ...(state.projectViews[id] ?? { project: null, plan: null }), loading: false },
        },
      }));
      get().pushToast({ type: 'error', title: 'Couldn\'t load project', caption: (err as Error).message });
    }
  },

  setIlluminatedZone: (zone) => set({ illuminatedZone: zone }),

  createProject: async (input) => {
    const { projectId } = await api.createProject(input);
    // Reload project list
    await get().loadProjects();
    return projectId;
  },

  deleteProject: async (id) => {
    // Optimistic
    const prev = get().projects;
    set({ projects: prev.filter((p) => p.id !== id), projectCount: get().projectCount - 1 });
    try {
      await api.deleteProject({ projectId: id });
      get().pushToast({ type: 'success', title: 'Project deleted' });
    } catch (err) {
      set({ projects: prev, projectCount: prev.length });
      get().pushToast({ type: 'error', title: 'Couldn\'t delete project', caption: (err as Error).message });
    }
  },

  duplicateProject: async (id) => {
    try {
      const { projectId } = await api.duplicateProject({ projectId: id });
      await get().loadProjects();
      get().pushToast({ type: 'success', title: 'Project duplicated' });
      return projectId;
    } catch (err) {
      get().pushToast({ type: 'error', title: 'Couldn\'t duplicate', caption: (err as Error).message });
      throw err;
    }
  },

  setProjectShareEnabled: async (id, enabled) => {
    // Optimistic update
    set((state) => ({
      projects: state.projects.map((p) => p.id === id ? { ...p, shareEnabled: enabled } : p),
      projectViews: state.projectViews[id]
        ? { ...state.projectViews, [id]: { ...state.projectViews[id], project: state.projectViews[id].project ? { ...state.projectViews[id].project!, shareEnabled: enabled } : null } }
        : state.projectViews,
    }));
    try {
      await api.setProjectShareEnabled({ projectId: id, enabled });
    } catch (err) {
      // Revert
      set((state) => ({
        projects: state.projects.map((p) => p.id === id ? { ...p, shareEnabled: !enabled } : p),
      }));
      get().pushToast({ type: 'error', title: 'Couldn\'t update sharing', caption: (err as Error).message });
    }
  },

  updateProject: async (id, updates) => {
    // Optimistic
    set((state) => ({
      projects: state.projects.map((p) => p.id === id ? { ...p, ...updates } : p),
      projectViews: state.projectViews[id]?.project
        ? { ...state.projectViews, [id]: { ...state.projectViews[id], project: { ...state.projectViews[id].project!, ...updates } } }
        : state.projectViews,
    }));
    try {
      await api.updateProject({ projectId: id, ...updates });
    } catch (err) {
      // On error, refetch
      get().loadProjects();
      get().pushToast({ type: 'error', title: 'Couldn\'t save changes', caption: (err as Error).message });
    }
  },

  pushToast: (toast) => {
    const id = Math.random().toString(36).slice(2);
    set({ toasts: [...get().toasts, { ...toast, id }] });
    const dismissAfter = toast.type === 'error' ? 6000 : 4000;
    setTimeout(() => get().dismissToast(id), dismissAfter);
  },

  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  setUser: (user) => set({ user }),
}));
