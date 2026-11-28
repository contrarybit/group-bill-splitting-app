import { Text, View } from 'react-native';
import { SplitPreview } from '@/components/bill/SplitPreview';
import { Button } from '@/components/ui/Button';
import { Snackbar } from '@/components/ui/Snackbar';
import { STRINGS } from '@/constants/strings';

interface ItemsEntryFooterProps {
  hasActivePriceInput: boolean;
  canContinue: boolean;
  validationMessage?: string;
  snackbarVisible: boolean;
  snackbarMessage: string;
  hasUndo: boolean;
  onUndo: () => void;
  onDismissSnackbar: () => void;
  onAppend: (suffix: '000' | 'k') => void;
  onNextItem: () => void;
  onContinue: () => void;
}

export function ItemsEntryFooter({
  hasActivePriceInput,
  canContinue,
  validationMessage,
  snackbarVisible,
  snackbarMessage,
  hasUndo,
  onUndo,
  onDismissSnackbar,
  onAppend,
  onNextItem,
  onContinue,
}: ItemsEntryFooterProps) {
  return (
    <View className="gap-2">
      <Snackbar
        visible={snackbarVisible}
        message={snackbarMessage}
        hasUndo={hasUndo}
        onUndo={onUndo}
        onDismiss={onDismissSnackbar}
      />
      {hasActivePriceInput ? (
        <View className="flex-row gap-2">
          <Button
            label={STRINGS.bill.quickKeys000}
            variant="secondary"
            className="flex-1"
            onPress={() => onAppend('000')}
          />
          <Button
            label={STRINGS.bill.quickKeysK}
            variant="secondary"
            className="flex-1"
            onPress={() => onAppend('k')}
          />
          <Button
            label={STRINGS.bill.nextItem}
            variant="secondary"
            className="flex-1"
            onPress={onNextItem}
          />
        </View>
      ) : null}
      <SplitPreview />
      <Button
        label={STRINGS.common.continue}
        onPress={onContinue}
        disabled={!canContinue}
      />
      {!canContinue && validationMessage ? (
        <Text className="text-center text-sm text-ink-muted dark:text-ink-dark-muted">
          {validationMessage}
        </Text>
      ) : null}
    </View>
  );
}
