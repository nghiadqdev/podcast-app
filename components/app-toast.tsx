import { Toaster } from 'sonner-native';

export function AppToast() {
  return (
    <Toaster
      position="top-center"
      richColors
      duration={2500}
      closeButton
      toastOptions={{
        style: {
          borderRadius: 12,
        },
      }}
    />
  );
}
