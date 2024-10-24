import { Asset } from '@/__generated__/API';
import { ParentEntityItem } from '@/api/entities/types';
import useStableCallback from '@/hooks/use-stable-callback';
import { challengesStore } from '@/stores/challenges-store';
import { Trans } from '@lingui/macro';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Typography
} from '@mui/material';
import { EntityPlayback } from '../playback/entity-playback';

type ChallengeWelcomeModalBaseProps = {
  asset: Asset;
  open: boolean;
  onClose: () => void;
} & Pick<ChallengeWelcomeModalProps, 'challenge'>;

function ChallengeWelcomeModalBase({
  open,
  onClose,
  asset,
  challenge
}: ChallengeWelcomeModalBaseProps) {
  return (
    <Dialog fullWidth open={open} onClose={onClose}>
      <EntityPlayback entity={challenge} disableMiniPlayer />
      <DialogContent>
        <Typography variant="h6" align="center">
          {asset.title}
        </Typography>
        <Typography align="center">{asset.description}</Typography>
      </DialogContent>
      <DialogActions>
        <Button fullWidth onClick={onClose}>
          <Trans id="challenge.welcome-video.cta">Let&apos;s go!</Trans>
        </Button>
      </DialogActions>
    </Dialog>
  );
}

type ChallengeWelcomeModalProps = {
  challenge: ParentEntityItem;
};

export function ChallengeWelcomeModal({
  challenge
}: ChallengeWelcomeModalProps) {
  const asset = challenge.assets.at(0);
  const isOpen =
    challengesStore.useTracked.challenge()[challenge.id]?.welcomeVideoVisible;
  const setIsOpen = challengesStore.set.setWelcomeVideoVisible;

  const onClose = useStableCallback(() => {
    setIsOpen(challenge.id, false);
  });

  if (!asset) {
    return null;
  }

  return (
    <ChallengeWelcomeModalBase
      challenge={challenge}
      asset={asset as Asset}
      open={!!isOpen}
      onClose={onClose}
    />
  );
}
