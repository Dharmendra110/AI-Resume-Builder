import {
  Sparkles,
  Cpu,
} from "lucide-react";

const providerLabels = {
  gemini: "Google Gemini",

  "ollama-local": "Ollama Local",

  "ollama-cloud": "Ollama Cloud",

  ollama: "Ollama",
};

const AIProviderBadge = ({
  meta,
}) => {
  if (!meta?.provider) {
    return null;
  }

  const Icon =
    meta.provider === "gemini"
      ? Sparkles
      : Cpu;

  return (
    <div className="flex flex-wrap items-center gap-2">

      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">

        <Icon size={13} />

        {
          providerLabels[meta.provider] ??
          meta.provider
        }

      </span>

      {meta.fallbackUsed && (
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
          Fallback used
        </span>
      )}

      {meta.model && (
        <span className="text-xs text-slate-500">
          {meta.model}
        </span>
      )}

    </div>
  );
};

export default AIProviderBadge;