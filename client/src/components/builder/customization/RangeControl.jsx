import { useId } from "react";

import {
  Minus,
  Plus,
} from "lucide-react";

const RangeControl = ({
  label,
  description,

  value,

  min,
  max,
  step = 1,

  unit = "",

  onChange,
}) => {
  const id = useId();

  const percentage =
    max > min
      ? Math.min(
          100,
          Math.max(
            0,
            ((value - min) / (max - min)) * 100
          )
        )
      : 0;

  const changeValue = (nextValue) => {
    const bounded = Math.min(
      max,
      Math.max(min, nextValue)
    );

    onChange(
      Number(bounded.toFixed(2))
    );
  };

  const controlClass =
    "flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="space-y-3">

      {/* Label and Current Value */}

      <div className="flex items-center justify-between gap-2">

        <label
          htmlFor={id}
          className="text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <output
          htmlFor={id}
          className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold tabular-nums text-indigo-700"
        >
          {value} {unit}
        </output>

      </div>

      {/* Slider Controls */}

      <div className="flex items-center gap-3">

        <button
          type="button"
          className={controlClass}
          aria-label={`Decrease ${label}`}
          disabled={value <= min}
          onClick={() =>
            changeValue(value - step)
          }
        >
          <Minus size={15} />
        </button>

        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-describedby={
            description
              ? `${id}-description`
              : undefined
          }
          aria-valuetext={`${value} ${unit}`}
          onChange={(event) =>
            changeValue(
              Number(event.target.value)
            )
          }
          style={{
            background: `linear-gradient(
              to right,
              #4f46e5 0%,
              #4f46e5 ${percentage}%,
              #e2e8f0 ${percentage}%,
              #e2e8f0 100%
            )`,
          }}
          className="h-2 min-w-0 flex-1 cursor-pointer appearance-none rounded-full accent-indigo-600"
        />

        <button
          type="button"
          className={controlClass}
          aria-label={`Increase ${label}`}
          disabled={value >= max}
          onClick={() =>
            changeValue(value + step)
          }
        >
          <Plus size={15} />
        </button>

      </div>

      {/* Range Labels */}

      <div className="flex items-center justify-between text-[11px] text-slate-400">

        <span>{min} {unit}</span>

        <span>{max} {unit}</span>

      </div>

      {description && (
        <p
          id={`${id}-description`}
          className="text-xs leading-relaxed text-slate-500"
        >
          {description}
        </p>
      )}

    </div>
  );
};

export default RangeControl;