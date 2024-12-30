import { useAppStore } from '@/stores/app-store-provider';
import { FeedbackModal } from './components/modal';

export function FeedbackProvider() {
  const appStore = useAppStore();
  const open = appStore.useTracked.feedbackOpen();
  const onClose = () => {
    appStore.set.feedbackOpen(false);
  };

  return open && <FeedbackModal open={open} onClose={onClose} />;
}
