import { appStore } from '@/stores/app-store';
import { FeedbackModal } from './components/modal';

export function FeedbackProvider() {
  const open = appStore.useTracked.feedbackOpen();
  const onClose = () => {
    appStore.set.feedbackOpen(false);
  };

  return open && <FeedbackModal open={open} onClose={onClose} />;
}
