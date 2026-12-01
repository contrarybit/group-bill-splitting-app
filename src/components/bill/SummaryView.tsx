import { useEffect, useMemo, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { Copy, Share2 } from 'lucide-react-native';
import { router } from 'expo-router';
import { Platform, Share, Text, View } from 'react-native';
import { SummaryVarianceCard } from '@/components/bill/SummaryVarianceCard';
import { SummaryMoneyLine } from '@/components/bill/SummaryMoneyLine';
import { SummaryShareDetails } from '@/components/bill/SummaryShareDetails';
import { SummaryWarnings } from '@/components/bill/SummaryWarnings';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { Snackbar } from '@/components/ui/Snackbar';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { BillStepHeader } from '@/components/bill/BillStepHeader';
import { STRINGS } from '@/constants/strings';
import type { HelpScreen } from '@/constants/help';
import { useHaptics } from '@/hooks/useHaptics';
import { useUndo } from '@/hooks/useUndo';
import { useTheme } from '@/theme/useTheme';
import { buildShareText, buildGroupTransferText } from '@/lib/share/buildShareText';
import { buildTransferText } from '@/lib/share/buildTransferText';
import { formatVnd } from '@/lib/money/format';
import type { BankAccount, Bill, SplitResult } from '@/types';

interface SummaryViewProps {
  bill: Bill;
  result: SplitResult;
  members: Record<string, { name: string }>;
  payerBanks?: Record<string, BankAccount>;
  onSave?: () => void;
  helpScreen?: HelpScreen;
  headerHint?: string;
}

export function SummaryView({
  bill,
  result,
  members,
  payerBanks = {},
  onSave,
  helpScreen = 'summary',
  headerHint = STRINGS.bill.hintSummary,
}: SummaryViewProps) {
  const theme = useTheme();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snackbar = useUndo();
  const haptics = useHaptics();
  const shareInput = useMemo(
    () => ({ bill, result, members, payerBanks }),
    [bill, result, members, payerBanks],
  );
  const recipients = Object.entries(result.settlementTotalsByRecipient);
  const varianceRecipientName = result.largestRecipientId
    ? (members[result.largestRecipientId]?.name ?? result.largestRecipientId)
    : '';

  useEffect(
    () => () => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    [],
  );

  const copyText = async (text: string, key: string, message: string) => {
    try {
      await Clipboard.setStringAsync(text, { android: { isSensitive: true } });
      setCopiedKey(key);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopiedKey(null), 2_000);
      snackbar.show(message);
      haptics.success();
    } catch {
      snackbar.show(STRINGS.common.actionFailed);
      haptics.warning();
    }
  };

  const copyRecipient = (recipientId: string) => {
    const bank = payerBanks[recipientId];
    const amount = result.settlementTotalsByRecipient[recipientId];
    if (amount === undefined) return;
    void copyText(
      buildTransferText({
        billTitle: bill.title,
        createdAt: bill.createdAt,
        recipientName: bank?.accountName || members[recipientId]?.name || recipientId,
        bank,
        amount,
      }),
      `recipient:${recipientId}`,
      STRINGS.summary.copiedRecipient,
    );
  };

  const copyAll = () => {
    void copyText(buildGroupTransferText(shareInput), 'group', STRINGS.summary.copiedGroup);
  };

  const shareBill = async () => {
    const text = buildShareText(shareInput);

    if (Platform.OS === 'web') {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
          await navigator.share({ text });
          snackbar.show(STRINGS.summary.shared);
          haptics.success();
        } else {
          await copyText(text, 'share', STRINGS.summary.copiedShare);
        }
      } catch (error) {
        if (
          typeof error === 'object' &&
          error !== null &&
          'name' in error &&
          error.name === 'AbortError'
        ) {
          return;
        }
        snackbar.show(STRINGS.common.actionFailed);
        haptics.warning();
      }
      return;
    }

    try {
      const response = await Share.share({ message: text });
      if (response.action !== Share.dismissedAction) {
        snackbar.show(STRINGS.summary.shared);
        haptics.success();
      }
    } catch {
      snackbar.show(STRINGS.common.actionFailed);
      haptics.warning();
    }
  };

  const goToMember = (memberId: string) => {
    router.push({ pathname: '/(tabs)/members', params: { memberId } });
  };

  return (
    <Screen
      contentClassName="gap-4 px-4 pb-6"
      footer={
        <View className="gap-2">
          <Snackbar
            visible={snackbar.visible}
            message={snackbar.message}
            onDismiss={snackbar.dismiss}
          />
          <View className="flex-row gap-2">
            <Button
              label={
                copiedKey === 'group' ? STRINGS.common.copied : STRINGS.summary.copyGroupTransfers
              }
              variant={copiedKey === 'group' ? 'primary' : 'secondary'}
              onPress={copyAll}
              disabled={recipients.length === 0}
              className="flex-1 px-2"
              icon={
                <Copy
                  size={18}
                  color={copiedKey === 'group' ? theme.colors.onAccent : theme.colors.accent}
                />
              }
            />
            <Button
              label={copiedKey === 'share' ? STRINGS.common.copied : STRINGS.summary.shareBill}
              variant={copiedKey === 'share' ? 'primary' : 'secondary'}
              onPress={() => void shareBill()}
              className="flex-1 px-2"
              icon={
                <Share2
                  size={18}
                  color={copiedKey === 'share' ? theme.colors.onAccent : theme.colors.accent}
                />
              }
            />
          </View>
          {onSave ? <Button label={STRINGS.summary.saveAndFinish} onPress={onSave} /> : null}
        </View>
      }
    >
      <BillStepHeader
        title={STRINGS.summary.title}
        hint={headerHint}
        currentStep={5}
        totalSteps={5}
        stepName={STRINGS.bill.stepNames.summary}
        helpScreen={helpScreen}
      />
      <View className="gap-1">
        <Text className="text-base text-muted ">{bill.title}</Text>
      </View>

      <GlassSurface className="gap-3 rounded-2xl border border-line p-4">
        <SummaryMoneyLine
          label={STRINGS.summary.totalBill}
          value={formatVnd(result.total)}
          prominent
        />
        <SummaryMoneyLine
          label={STRINGS.summary.totalCollected}
          value={formatVnd(result.collected)}
        />
        <SummaryMoneyLine
          label={STRINGS.summary.payerNetCost}
          value={formatVnd(result.payerNetCost)}
          prominent
        />
      </GlassSurface>

      <SummaryVarianceCard result={result} recipientName={varianceRecipientName} />
      <SummaryWarnings result={result} />

      <View className="gap-3">
        <Text className="text-xl font-bold text-primary ">{STRINGS.summary.transactions}</Text>
        {result.settlements.length === 0 ? (
          <Text className="text-base text-muted ">{STRINGS.summary.noTransfers}</Text>
        ) : (
          result.settlements.map((settlement, index) => {
            const from = members[settlement.fromId]?.name ?? settlement.fromId;
            const to = members[settlement.toId]?.name ?? settlement.toId;
            return (
              <View
                key={`${settlement.fromId}-${settlement.toId}-${index}`}
                className="gap-2 rounded-2xl border border-line bg-surface-raised p-4  "
              >
                <Text className="text-base font-semibold text-primary ">
                  {STRINGS.summary.sendTransfer(from, to)}
                </Text>
                <Text className="text-2xl font-bold tabular-nums text-primary ">
                  {formatVnd(settlement.amount)}
                </Text>
              </View>
            );
          })
        )}
      </View>

      <SummaryShareDetails shares={result.shares} members={members} />

      <View className="gap-3">
        <Text className="text-xl font-bold text-primary ">{STRINGS.summary.bankDetails}</Text>
        {recipients.map(([recipientId, amount]) => {
          const bank = payerBanks[recipientId];
          const name = members[recipientId]?.name ?? recipientId;
          const isCopied = copiedKey === `recipient:${recipientId}`;
          return (
            <View
              key={recipientId}
              className="gap-2 rounded-2xl border border-line bg-surface-raised p-4  "
            >
              <Text className="text-lg font-semibold text-primary ">{name}</Text>
              {bank ? (
                <Text className="text-base text-muted ">
                  {`${bank.bankName} • ${bank.accountNumber} • ${bank.accountName}`}
                </Text>
              ) : (
                <Text className="text-base text-muted ">{STRINGS.summary.noBank}</Text>
              )}
              <SummaryMoneyLine label={STRINGS.summary.transferAmount} value={formatVnd(amount)} />
              <View className="flex-row gap-2">
                <Button
                  label={isCopied ? STRINGS.common.copied : STRINGS.summary.copyTransfer}
                  variant={isCopied ? 'primary' : 'secondary'}
                  onPress={() => copyRecipient(recipientId)}
                  className="flex-1 px-2"
                  icon={
                    <Copy
                      size={18}
                      color={isCopied ? theme.colors.onAccent : theme.colors.accent}
                    />
                  }
                />
                {onSave ? (
                  <Button
                    label={bank ? STRINGS.summary.editBank : STRINGS.summary.addBank}
                    variant="ghost"
                    onPress={() => goToMember(recipientId)}
                    className="flex-1 px-2"
                  />
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </Screen>
  );
}
