import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { newId } from '@/lib/id';
import type { BankAccount, Member } from '@/types';
import { createSafeJSONStorage } from './storage';

export const MEMBERS_STORAGE_KEY = '@chiabill/members';
export const MEMBERS_STORAGE_VERSION = 1;

interface PersistedMembersData {
  members: Member[];
}

interface MembersState extends PersistedMembersData {
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  addMember: (name: string, bank?: BankAccount) => { member: Member; isDuplicate: boolean };
  updateMember: (id: string, patch: Partial<Omit<Member, 'id' | 'createdAt'>>) => void;
  removeMember: (id: string) => Member | undefined;
  restoreMember: (member: Member) => void;
  toggleFrequent: (id: string) => void;
  touchMembers: (ids: string[]) => void;
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null;
}

function isValidBankAccount(val: unknown): val is BankAccount {
  if (!isRecord(val)) return false;
  return (
    typeof val.bankCode === 'string' &&
    typeof val.bankName === 'string' &&
    typeof val.accountNumber === 'string' &&
    typeof val.accountName === 'string'
  );
}

function isValidMember(val: unknown): val is Member {
  if (!isRecord(val)) return false;
  if (
    typeof val.id !== 'string' ||
    typeof val.name !== 'string' ||
    typeof val.isFrequent !== 'boolean' ||
    typeof val.createdAt !== 'number'
  ) {
    return false;
  }
  if (val.bank !== undefined && !isValidBankAccount(val.bank)) {
    return false;
  }
  if (val.lastUsedAt !== undefined && typeof val.lastUsedAt !== 'number') {
    return false;
  }
  return true;
}

/**
 * Validates untrusted persisted data from AsyncStorage and falls back safely.
 */
export function validateMembersState(raw: unknown): PersistedMembersData {
  if (!isRecord(raw) || !Array.isArray(raw.members)) {
    return { members: [] };
  }
  const validMembers = raw.members.filter(isValidMember);
  return { members: validMembers };
}

export function migrateMembersState(raw: unknown, _version: number): PersistedMembersData {
  return validateMembersState(raw);
}

/**
 * Sorts members per SPEC 5.1: frequent first, then lastUsedAt desc, then name asc.
 */
export function sortMembers(members: readonly Member[]): Member[] {
  return [...members].sort((a, b) => {
    if (a.isFrequent !== b.isFrequent) {
      return a.isFrequent ? -1 : 1;
    }
    const usedA = a.lastUsedAt ?? 0;
    const usedB = b.lastUsedAt ?? 0;
    if (usedA !== usedB) {
      return usedB - usedA;
    }
    return a.name.localeCompare(b.name, 'vi');
  });
}

export const useMembersStore = create<MembersState>()(
  persist(
    (set, get) => ({
      members: [],
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      addMember: (name, bank) => {
        const trimmed = name.trim();
        const lower = trimmed.toLowerCase();
        const isDuplicate = get().members.some((m) => m.name.trim().toLowerCase() === lower);
        const now = Date.now();
        const member: Member = {
          id: newId(),
          name: trimmed,
          isFrequent: false,
          bank,
          lastUsedAt: now,
          createdAt: now,
        };
        set((state) => ({ members: [member, ...state.members] }));
        return { member, isDuplicate };
      },
      updateMember: (id, patch) => {
        set((state) => ({
          members: state.members.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }));
      },
      removeMember: (id) => {
        const existing = get().members.find((m) => m.id === id);
        if (!existing) return undefined;
        set((state) => ({ members: state.members.filter((m) => m.id !== id) }));
        return existing;
      },
      restoreMember: (member) => {
        set((state) => {
          if (state.members.some((m) => m.id === member.id)) {
            return state;
          }
          return { members: [member, ...state.members] };
        });
      },
      toggleFrequent: (id) => {
        set((state) => ({
          members: state.members.map((m) =>
            m.id === id ? { ...m, isFrequent: !m.isFrequent } : m,
          ),
        }));
      },
      touchMembers: (ids) => {
        const idSet = new Set(ids);
        const now = Date.now();
        set((state) => ({
          members: state.members.map((m) => (idSet.has(m.id) ? { ...m, lastUsedAt: now } : m)),
        }));
      },
    }),
    {
      name: MEMBERS_STORAGE_KEY,
      version: MEMBERS_STORAGE_VERSION,
      storage: createSafeJSONStorage<PersistedMembersData>(),
      partialize: (state) => ({ members: state.members }),
      migrate: migrateMembersState,
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
