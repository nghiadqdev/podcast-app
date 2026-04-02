import { toast } from 'sonner-native';

export function showErrorToast(message: string): void {
  toast.error(message);
}

export function showSuccessToast(message: string): void {
  toast.success(message);
}

export function showInfoToast(message: string): void {
  toast.info(message);
}
