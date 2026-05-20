import { CHANNEL_CLASSES, type Channel } from '@/utils/channels';

interface ChannelBadgeProps {
  channel: Channel;
}

export function ChannelBadge({ channel }: ChannelBadgeProps) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CHANNEL_CLASSES[channel]}`}>
      {channel}
    </span>
  );
}
