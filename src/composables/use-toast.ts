import { useToast as useVorkToast, type ToastTone } from 'vork-ui';

export type ToastType = ToastTone;

export interface IUseToastReturn {
  pushToast: (message: string, type?: ToastType, durationMs?: number) => void;
}

export const useToast = (): IUseToastReturn => {
  const vorkToast = useVorkToast();

  const pushToast = (message: string, type: ToastType = 'info', durationMs = 3200): void => {
    vorkToast.push(message, {
      tone: type,
      duration: durationMs,
    });
  };

  return {
    pushToast,
  };
};
