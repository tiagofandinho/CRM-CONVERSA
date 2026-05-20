export type Channel = 'WhatsApp' | 'Instagram' | 'E-mail' | 'Chat Web' | 'Facebook';

export const CHANNEL_CLASSES: Record<Channel, string> = {
  WhatsApp:  'bg-green-100 text-green-700',
  Instagram: 'bg-pink-100 text-pink-700',
  'E-mail':  'bg-blue-100 text-blue-700',
  'Chat Web':'bg-slate-100 text-slate-700',
  Facebook:  'bg-indigo-100 text-indigo-700',
};
