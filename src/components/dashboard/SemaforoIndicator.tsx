interface Props {
  color: 'green' | 'yellow' | 'red';
  label: string;
}

const colorMap = {
  green: 'bg-green-500',
  yellow: 'bg-amber-400',
  red: 'bg-red-500',
};

export default function SemaforoIndicator({ color, label }: Props) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full ${colorMap[color]}`} />
      <span className="text-sm">{label}</span>
    </span>
  );
}
