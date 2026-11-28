import { useCallback, useMemo } from 'react';
import { calculateSplit } from '@/lib/split/calculate';
import { useDraftBillStore } from '@/store/draftBill';
import type { BillItem, SplitResult } from '@/types';

interface UseSplitResult {
  result: SplitResult | null;
  getItemSubtotal: (item: BillItem) => number;
}

export function useSplitResult(): UseSplitResult {
  const bill = useDraftBillStore((state) => state.bill);
  const result = useMemo(() => (bill ? calculateSplit(bill) : null), [bill]);

  const getItemSubtotal = useCallback(
    (item: BillItem) => {
      if (!bill) return 0;
      const resultForItem = calculateSplit({
        ...bill,
        mode: 'itemized',
        items: [item],
        payments: [],
      });
      return resultForItem.itemSubtotals[item.id] ?? 0;
    },
    [bill],
  );

  return { result, getItemSubtotal };
}
