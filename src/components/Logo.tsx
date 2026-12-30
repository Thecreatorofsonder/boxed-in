interface Props {
  size?: number;
  className?: string;
}

export default function Logo({ size = 28, className }: Props) {
  return (
    <img
      src="/favicon.svg"
      width={size}
      height={size}
      alt=""
      className={className}
    />
  );
}
