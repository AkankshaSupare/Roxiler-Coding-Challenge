interface Props {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function StarRating({ value, onChange, readonly, size = 'md' }: Props) {
  const fontSize = size === 'sm' ? '1rem' : size === 'lg' ? '1.8rem' : '1.3rem';
  return (
    <span className="star-rating">
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className={`star ${n <= value ? 'filled' : 'empty'} ${readonly ? 'readonly' : ''}`}
          style={{ fontSize }}
          onClick={() => !readonly && onChange?.(n)}
          role={readonly ? undefined : 'button'}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
        >★</span>
      ))}
    </span>
  );
}
