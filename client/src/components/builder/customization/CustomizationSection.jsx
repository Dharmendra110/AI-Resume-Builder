const CustomizationSection = ({
  title,
  description,
  children,
}) => {
  return (
    <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      {(title || description) && (
        <div>

          {title && (
            <h3 className="text-sm font-semibold text-slate-900">
              {title}
            </h3>
          )}

          {description && (
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {description}
            </p>
          )}

        </div>
      )}

      {children}

    </section>
  );
};

export default CustomizationSection;