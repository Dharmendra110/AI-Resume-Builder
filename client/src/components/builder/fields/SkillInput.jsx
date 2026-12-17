import { useId, useState } from "react";

import { Plus, X } from "lucide-react";

import Button from "../../common/Button.jsx";

import { FORM_LIMITS } from "../../../constants/formOptions.js";

const SkillInput = ({
  label,
  value = [],
  onChange,
  placeholder = "Add a skill",
  suggestions = [],
  helperText,
  maxItems = FORM_LIMITS.skillsPerCategory,
  maxLength = FORM_LIMITS.skillLength,
}) => {
  const inputId = useId();

  const [input, setInput] = useState("");
  const [error, setError] = useState("");

  const items = Array.isArray(value) ? value : [];

  const addItems = (text) => {
    const candidates = String(text)
      .split(/[,;\n]+/)
      .map((item) => item.trim())
      .filter(Boolean);

    if (!candidates.length) return;

    const next = [...items];

    const existing = new Set(items.map((item) => item.toLowerCase()));

    let message = "";

    for (const item of candidates) {
      const key = item.toLowerCase();

      if (existing.has(key)) {
        message = `"${item}" is already added.`;
        continue;
      }

      if (item.length > maxLength) {
        message = `Maximum ${maxLength} characters per item.`;
        continue;
      }

      if (next.length >= maxItems) {
        message = `Maximum ${maxItems} items allowed.`;
        break;
      }

      next.push(item);
      existing.add(key);
    }

    if (next.length !== items.length) {
      onChange(next);
    }

    setInput("");
    setError(message);
  };

  const removeItem = (item) => {
    onChange(items.filter((value) => value !== item));

    setError("");
  };

  const handleKeyDown = (event) => {
    // Do not interrupt IME typing

    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "Enter" || event.key === "," || event.key === ";") {
      event.preventDefault();

      addItems(input);
    }
  };

  const filteredSuggestions = suggestions
    .filter(
      (suggestion) =>
        !items.some((item) => item.toLowerCase() === suggestion.toLowerCase()),
    )
    .filter((suggestion) =>
      suggestion.toLowerCase().includes(input.toLowerCase()),
    )
    .slice(0, 8);

  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
          {label}
        </label>

        <span className="text-xs text-slate-400">
          {items.length}/{maxItems}
        </span>
      </div>

      {/* Selected Tags */}

      <div className="rounded-xl border border-slate-300 bg-white p-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex max-w-full items-center gap-2 rounded-md bg-indigo-50 px-2.5 py-1.5 text-xs font-medium text-indigo-700"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">{item}</span>

              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() => removeItem(item)}
                className="shrink-0 rounded p-0.5 hover:bg-indigo-100"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>

        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2">
          <input
            id={inputId}
            type="text"
            value={input}
            disabled={items.length >= maxItems}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
            onChange={(event) => {
              setInput(event.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              items.length >= maxItems ? "Limit reached" : placeholder
            }
            className="min-w-24 flex-1 bg-transparent py-2 text-base text-slate-700 outline-none placeholder:text-slate-400 sm:text-sm"
          />

          <Button
            size="icon"
            variant="secondary"
            aria-label="Add item"
            disabled={!input.trim() || items.length >= maxItems}
            onClick={() => addItems(input)}
          >
            <Plus size={16} />
          </Button>
        </div>
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-xs text-red-600"
        >
          {error}
        </p>
      )}

      {helperText && <p className="text-xs text-slate-500">{helperText}</p>}

      {/* Suggestions */}

      {filteredSuggestions.length > 0 && items.length < maxItems && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Suggested skills — add only those you actually know.
          </p>

          <div className="flex flex-wrap gap-2">
            {filteredSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addItems(suggestion)}
                className="inline-flex max-w-full items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                <Plus size={12} />

                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillInput;
