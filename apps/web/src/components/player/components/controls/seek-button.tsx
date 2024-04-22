import { SeekButton, Tooltip } from "@vidstack/react";
import { SeekBackward15Icon, SeekForward15Icon } from "@vidstack/react/icons";

export function BackwardSeekButton() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <SeekButton
          className="vds-seek-backward-button vds-button"
          seconds={-15}
        >
          <SeekBackward15Icon className="vds-icon" />
        </SeekButton>
      </Tooltip.Trigger>
      <Tooltip.Content className="vds-tooltip-content" placement="top start">
        Seek backward
      </Tooltip.Content>
    </Tooltip.Root>
  );
}

export function ForwardSeekButton() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <SeekButton className="vds-seek-forward-button vds-button" seconds={15}>
          <SeekForward15Icon className="vds-icon" />
        </SeekButton>
      </Tooltip.Trigger>
      <Tooltip.Content className="vds-tooltip-content" placement="top start">
        Seek forward
      </Tooltip.Content>
    </Tooltip.Root>
  );
}
