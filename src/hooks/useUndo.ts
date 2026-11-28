import { useCallback, useEffect, useRef, useState } from 'react';

interface UndoState {
  visible: boolean;
  message: string;
  onUndo?: () => void;
}

const SNACKBAR_DURATION_MS = 5000;

export function useUndo() {
  const [state, setState] = useState<UndoState>({ visible: false, message: '' });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setState((prev) => ({ ...prev, visible: false, onUndo: undefined }));
  }, []);

  const show = useCallback((message: string, onUndo?: () => void) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setState({ visible: true, message, onUndo });
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setState((prev) => ({ ...prev, visible: false, onUndo: undefined }));
    }, SNACKBAR_DURATION_MS);
  }, []);

  const triggerUndo = useCallback(() => {
    const fn = state.onUndo;
    dismiss();
    fn?.();
  }, [dismiss, state.onUndo]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return {
    visible: state.visible,
    message: state.message,
    hasUndo: Boolean(state.onUndo),
    show,
    dismiss,
    triggerUndo,
  };
}
