import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SummaryMoneyLine } from '@/components/bill/SummaryMoneyLine';
import { STRINGS } from '@/constants/strings';
import { formatVnd } from '@/lib/money/format';
import { useTheme } from '@/theme/useTheme';
import type { PersonShare } from '@/types';

interface SummaryShareDetailsProps {
  shares: PersonShare[];
  members: Record<string, { name: string }>;
}

export function SummaryShareDetails({ shares, members }: SummaryShareDetailsProps) {
  const [expanded, setExpanded] = useState(false);
  const theme = useTheme();

  return (
    <View className="gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((current) => !current)}
        className="min-h-[48px] flex-row items-center justify-between"
      >
        <Text className="text-xl font-bold text-primary ">
          {expanded ? STRINGS.summary.collapseDetails : STRINGS.summary.expandDetails}
        </Text>
        <ChevronDown color={theme.colors.accent} size={22} />
      </Pressable>
      {expanded
        ? shares.map((share) => (
            <View
              key={share.memberId}
              className="gap-2 rounded-2xl border border-line bg-surface-raised p-4  "
            >
              <Text className="text-lg font-semibold text-primary ">
                {members[share.memberId]?.name ?? share.memberId}
              </Text>
              <SummaryMoneyLine label={STRINGS.summary.itemShare} value={formatVnd(share.base)} />
              <SummaryMoneyLine
                label={STRINGS.summary.extrasShare}
                value={formatVnd(share.extras)}
              />
              <SummaryMoneyLine label={STRINGS.summary.paid} value={formatVnd(share.paid)} />
              <SummaryMoneyLine label={STRINGS.summary.net} value={formatVnd(share.net)} />
            </View>
          ))
        : null}
    </View>
  );
}
