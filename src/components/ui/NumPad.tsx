import { View } from 'react-native';
import { STRINGS } from '@/constants/strings';
import { Button } from './Button';

interface NumPadProps {
  onKey: (key: string) => void;
  onDelete: () => void;
}

export function NumPad({ onKey, onDelete }: NumPadProps) {
  return (
    <View className="gap-2">
      <View className="flex-row gap-2">
        {['1', '2', '3'].map((key) => (
          <Button key={key} label={key} variant="secondary" className="flex-1" onPress={() => onKey(key)} />
        ))}
      </View>
      <View className="flex-row gap-2">
        {['4', '5', '6'].map((key) => (
          <Button key={key} label={key} variant="secondary" className="flex-1" onPress={() => onKey(key)} />
        ))}
      </View>
      <View className="flex-row gap-2">
        {['7', '8', '9'].map((key) => (
          <Button key={key} label={key} variant="secondary" className="flex-1" onPress={() => onKey(key)} />
        ))}
      </View>
      <View className="flex-row gap-2">
        <Button
          label={STRINGS.bill.quickKeys000}
          variant="secondary"
          className="flex-1"
          onPress={() => onKey('000')}
        />
        <Button label="0" variant="secondary" className="flex-1" onPress={() => onKey('0')} />
        <Button
          label={STRINGS.bill.quickKeysK}
          variant="secondary"
          className="flex-1"
          onPress={() => onKey('k')}
        />
        <Button
          label={STRINGS.bill.deleteLastDigit}
          variant="secondary"
          className="flex-1"
          onPress={onDelete}
        />
      </View>
    </View>
  );
}
