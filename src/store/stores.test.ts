import { toUpperNoAccent } from '@/lib/id';
import { migrateMembersState, sortMembers, useMembersStore, validateMembersState } from './members';
import { migrateSettingsState, useSettingsStore, validateSettingsState } from './settings';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
}));

describe('useMembersStore', () => {
  beforeEach(() => {
    useMembersStore.setState({ members: [], hasHydrated: true });
  });

  it('adds, detects duplicates, removes, and restores members', () => {
    const first = useMembersStore.getState().addMember('An');
    expect(first.isDuplicate).toBe(false);
    expect(useMembersStore.getState().members).toHaveLength(1);

    const dup = useMembersStore.getState().addMember('an');
    expect(dup.isDuplicate).toBe(true);
    expect(useMembersStore.getState().members).toHaveLength(2);

    const removed = useMembersStore.getState().removeMember(first.member.id);
    expect(removed?.id).toBe(first.member.id);
    expect(useMembersStore.getState().members).toHaveLength(1);

    if (removed) {
      useMembersStore.getState().restoreMember(removed);
    }
    expect(useMembersStore.getState().members).toHaveLength(2);
  });

  it('toggles frequent and sorts frequent -> lastUsedAt desc -> name asc', () => {
    const m1 = useMembersStore.getState().addMember('Cường').member;
    const m2 = useMembersStore.getState().addMember('Bình').member;
    const m3 = useMembersStore.getState().addMember('An').member;

    useMembersStore.getState().updateMember(m1.id, { lastUsedAt: 100 });
    useMembersStore.getState().updateMember(m2.id, { lastUsedAt: 200 });
    useMembersStore.getState().updateMember(m3.id, { lastUsedAt: 100 });
    useMembersStore.getState().toggleFrequent(m1.id);

    const sorted = sortMembers(useMembersStore.getState().members);
    expect(sorted.map((m) => m.name)).toEqual(['Cường', 'Bình', 'An']);
  });

  it('validates and migrates corrupted storage data safely', () => {
    expect(validateMembersState(null)).toEqual({ members: [] });
    expect(validateMembersState('corrupt')).toEqual({ members: [] });
    expect(
      migrateMembersState(
        {
          members: [
            { id: '1', name: 'Hùng', isFrequent: true, createdAt: 1 },
            { id: 123, name: 'Bad' },
            { id: '2', name: 'Lan', isFrequent: false, createdAt: 2, bank: { invalid: true } },
          ],
        },
        0,
      ),
    ).toEqual({
      members: [{ id: '1', name: 'Hùng', isFrequent: true, createdAt: 1 }],
    });
  });
});

describe('useSettingsStore', () => {
  it('updates settings and validates corrupted storage data', () => {
    useSettingsStore.getState().setDefaultPayerId('m1');
    useSettingsStore.getState().setRounding({ unit: 5000, mode: 'up' });
    useSettingsStore.getState().setDefaultVatBp(800);
    useSettingsStore.getState().setDefaultServiceBp(500);
    useSettingsStore.getState().setDefaultAllAssignees(false);
    useSettingsStore.getState().setHasSeenOnboarding(true);

    const state = useSettingsStore.getState();
    expect(state.defaultPayerId).toBe('m1');
    expect(state.rounding).toEqual({ unit: 5000, mode: 'up' });
    expect(state.defaultVatBp).toBe(800);
    expect(state.defaultServiceBp).toBe(500);
    expect(state.defaultAllAssignees).toBe(false);
    expect(state.hasSeenOnboarding).toBe(true);
    useSettingsStore.getState().setTheme({ mode: 'dark', style: 'glass', fontScale: 'large' });
    expect(useSettingsStore.getState().theme).toEqual({
      mode: 'dark',
      style: 'glass',
      accent: 'green',
      fontScale: 'large',
    });

    expect(validateSettingsState('broken')).toEqual({
      defaultPayerId: undefined,
      rounding: { unit: 1000, mode: 'nearest' },
      defaultVatBp: 0,
      defaultServiceBp: 0,
      defaultAllAssignees: true,
      hasSeenOnboarding: false,
      theme: { mode: 'system', style: 'standard', accent: 'green', fontScale: 'normal' },
    });

    expect(
      migrateSettingsState(
        {
          rounding: { unit: 999, mode: 'invalid' },
          defaultVatBp: -5,
          defaultServiceBp: 500,
          defaultAllAssignees: false,
        },
        0,
      ),
    ).toEqual({
      defaultPayerId: undefined,
      rounding: { unit: 1000, mode: 'nearest' },
      defaultVatBp: 0,
      defaultServiceBp: 500,
      defaultAllAssignees: false,
      hasSeenOnboarding: false,
      theme: { mode: 'system', style: 'standard', accent: 'green', fontScale: 'normal' },
    });

    expect(
      migrateSettingsState({ defaultAllAssignees: true, hasSeenOnboarding: true }, 1)
        .hasSeenOnboarding,
    ).toBe(true);

    expect(
      migrateSettingsState(
        {
          defaultVatBp: 800,
          hasSeenOnboarding: true,
          theme: { mode: 'dark', style: 'amoled', accent: 'violet', fontScale: 'xlarge' },
        },
        2,
      ),
    ).toMatchObject({
      defaultVatBp: 800,
      hasSeenOnboarding: true,
      theme: { mode: 'dark', style: 'amoled', accent: 'violet', fontScale: 'xlarge' },
    });
  });
});

describe('toUpperNoAccent', () => {
  it('normalizes Vietnamese names with diacritics and đ/Đ', () => {
    expect(toUpperNoAccent('Nguyễn Văn Đạt')).toBe('NGUYEN VAN DAT');
    expect(toUpperNoAccent('  trần   thị   đào ')).toBe('TRAN THI DAO');
  });
});
