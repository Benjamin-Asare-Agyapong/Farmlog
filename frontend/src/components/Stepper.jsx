import { MinusIcon, PlusIcon } from './Icons';

export default function Stepper({ value, onChange, min = 0, max = 9999, step = 1 }) {
  const dec = () => onChange(Math.max(min, (value || 0) - step));
  const inc = () => onChange(Math.min(max, (value || 0) + step));

  return (
    <div className="stepper">
      <button type="button" onClick={dec} aria-label="Decrease">
        <MinusIcon style={{ fontSize: '1.1rem' }} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        value={value || 0}
        onChange={e => {
          const v = parseInt(e.target.value) || 0;
          onChange(Math.max(min, Math.min(max, v)));
        }}
      />
      <button type="button" onClick={inc} aria-label="Increase">
        <PlusIcon style={{ fontSize: '1.1rem' }} />
      </button>
    </div>
  );
}
