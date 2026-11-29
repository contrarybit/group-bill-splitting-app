import { useState } from 'react';
import { ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { OnboardingSheet } from '@/components/ui/OnboardingSheet';
import { Screen } from '@/components/ui/Screen';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { STRINGS } from '@/constants/strings';
import { useHaptics } from '@/hooks/useHaptics';
import { formatBp } from '@/lib/money/format';
import { parsePercentToBp } from '@/lib/money/parse';
import { sortMembers, useMembersStore } from '@/store/members';
import { useSettingsStore } from '@/store/settings';
import type { RoundingMode, RoundingUnit } from '@/types';

const ROUNDING_UNITS: readonly RoundingUnit[] = [0, 1000, 5000, 10000];
const ROUNDING_MODES: readonly RoundingMode[] = ['nearest', 'up', 'down'];

function bpToInput(bp: number): string {
  return formatBp(bp).replace('%', '');
}

export default function SettingsScreen() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const haptics = useHaptics();
  const members = useMembersStore((s) => s.members);

  const defaultPayerId = useSettingsStore((s) => s.defaultPayerId);
  const rounding = useSettingsStore((s) => s.rounding);
  const defaultVatBp = useSettingsStore((s) => s.defaultVatBp);
  const defaultServiceBp = useSettingsStore((s) => s.defaultServiceBp);
  const defaultAllAssignees = useSettingsStore((s) => s.defaultAllAssignees);
  const setHasSeenOnboarding = useSettingsStore((s) => s.setHasSeenOnboarding);

  const setDefaultPayerId = useSettingsStore((s) => s.setDefaultPayerId);
  const setRounding = useSettingsStore((s) => s.setRounding);
  const setDefaultVatBp = useSettingsStore((s) => s.setDefaultVatBp);
  const setDefaultServiceBp = useSettingsStore((s) => s.setDefaultServiceBp);
  const setDefaultAllAssignees = useSettingsStore((s) => s.setDefaultAllAssignees);

  const [vatText, setVatText] = useState(() => bpToInput(defaultVatBp));
  const [serviceText, setServiceText] = useState(() => bpToInput(defaultServiceBp));
  const [vatError, setVatError] = useState(false);
  const [serviceError, setServiceError] = useState(false);

  const sortedMembers = sortMembers(members);

  const commitVat = () => {
    const bp = parsePercentToBp(vatText);
    if (bp === null) {
      setVatError(true);
      setVatText(bpToInput(defaultVatBp));
      return;
    }
    setVatError(false);
    setDefaultVatBp(bp);
    setVatText(bpToInput(bp));
  };

  const commitService = () => {
    const bp = parsePercentToBp(serviceText);
    if (bp === null) {
      setServiceError(true);
      setServiceText(bpToInput(defaultServiceBp));
      return;
    }
    setServiceError(false);
    setDefaultServiceBp(bp);
    setServiceText(bpToInput(bp));
  };

  return (
    <Screen contentClassName="px-4 pb-8 pt-4">
      <ScreenHeader
        title={STRINGS.settings.title}
        hint={STRINGS.settings.hint}
        helpScreen="settings"
        className="-mx-4 px-4"
      />

      {/* Default Payer */}
      <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <Text className="text-base font-semibold text-ink dark:text-ink-dark">
          {STRINGS.settings.defaultPayerTitle}
        </Text>
        <Text className="mb-3 mt-0.5 text-sm text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.settings.defaultPayerDesc}
        </Text>
        {sortedMembers.length === 0 ? (
          <Text className="text-sm text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.settings.noMembersHint}
          </Text>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-2"
          >
            <Chip
              label={STRINGS.common.none}
              selected={!defaultPayerId}
              onPress={() => {
                haptics.light();
                setDefaultPayerId(undefined);
              }}
            />
            {sortedMembers.map((m) => (
              <Chip
                key={m.id}
                label={m.name}
                selected={defaultPayerId === m.id}
                onPress={() => {
                  haptics.light();
                  setDefaultPayerId(m.id);
                }}
              />
            ))}
          </ScrollView>
        )}
      </View>

      {/* Default Rounding */}
      <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <Text className="mb-3 text-base font-semibold text-ink dark:text-ink-dark">
          {STRINGS.settings.roundingTitle}
        </Text>

        <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.settings.roundingUnitLabel}
        </Text>
        <View className="mb-4 flex-row flex-wrap gap-2">
          {ROUNDING_UNITS.map((unit) => (
            <Chip
              key={unit}
              label={STRINGS.settings.roundingUnits[unit]}
              selected={rounding.unit === unit}
              onPress={() => {
                haptics.light();
                setRounding({ ...rounding, unit });
              }}
            />
          ))}
        </View>

        <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
          {STRINGS.settings.roundingModeLabel}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {ROUNDING_MODES.map((mode) => (
            <Chip
              key={mode}
              label={STRINGS.settings.roundingModes[mode]}
              selected={rounding.mode === mode}
              onPress={() => {
                haptics.light();
                setRounding({ ...rounding, mode });
              }}
            />
          ))}
        </View>
      </View>

      {/* Default VAT & Service */}
      <View className="mb-6 rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <Text className="mb-3 text-base font-semibold text-ink dark:text-ink-dark">
          {STRINGS.settings.taxTitle}
        </Text>

        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.settings.vatLabel}
          </Text>
          <TextInput
            value={vatText}
            onChangeText={(text) => {
              setVatText(text);
              setVatError(false);
            }}
            onBlur={commitVat}
            onSubmitEditing={commitVat}
            placeholder={STRINGS.settings.percentPlaceholder}
            placeholderTextColor="#94A3B8"
            inputMode="decimal"
            selectTextOnFocus
            className="min-h-[48px] rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
          />
          {vatError ? (
            <Text className="mt-1 text-sm text-red-600 dark:text-red-400">
              {STRINGS.settings.invalidPercent}
            </Text>
          ) : null}
        </View>

        <View>
          <Text className="mb-2 text-sm font-medium text-ink-muted dark:text-ink-dark-muted">
            {STRINGS.settings.serviceLabel}
          </Text>
          <TextInput
            value={serviceText}
            onChangeText={(text) => {
              setServiceText(text);
              setServiceError(false);
            }}
            onBlur={commitService}
            onSubmitEditing={commitService}
            placeholder={STRINGS.settings.percentPlaceholder}
            placeholderTextColor="#94A3B8"
            inputMode="decimal"
            selectTextOnFocus
            className="min-h-[48px] rounded-xl border border-line bg-surface px-4 text-base text-ink dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark"
          />
          {serviceError ? (
            <Text className="mt-1 text-sm text-red-600 dark:text-red-400">
              {STRINGS.settings.invalidPercent}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Default All Assignees */}
      <View className="rounded-2xl border border-line bg-card p-4 dark:border-line-dark dark:bg-card-dark">
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-base font-semibold text-ink dark:text-ink-dark">
              {STRINGS.settings.defaultAllAssigneesLabel}
            </Text>
            <Text className="mt-0.5 text-sm text-ink-muted dark:text-ink-dark-muted">
              {STRINGS.settings.defaultAllAssigneesDesc}
            </Text>
          </View>
          <Switch
            value={defaultAllAssignees}
            onValueChange={(val) => {
              haptics.light();
              setDefaultAllAssignees(val);
            }}
          />
        </View>
      </View>
      <Button
        label={STRINGS.settings.replayOnboarding}
        variant="secondary"
        onPress={() => setShowOnboarding(true)}
        className="mt-4"
      />
      <OnboardingSheet
        visible={showOnboarding}
        onComplete={() => {
          setHasSeenOnboarding(true);
          setShowOnboarding(false);
        }}
      />
    </Screen>
  );
}
