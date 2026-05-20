interface AvatarProps {
  name: string;
  large?: boolean;
}

export function Avatar({ name, large = false }: AvatarProps) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <span
      aria-label={name}
      className={`inline-flex items-center justify-center rounded-full bg-[#155B9C] text-white font-medium flex-shrink-0 ${
        large ? 'w-12 h-12 text-base' : 'w-8 h-8 text-sm'
      }`}
    >
      {initials}
    </span>
  );
}
