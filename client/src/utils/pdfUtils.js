export function sanitizeFilename(value) {
  return (
    String(value ?? "")
      .normalize("NFKC")
      // eslint-disable-next-line no-control-regex
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")

      .replace(/\s+/g, "_")

      .replace(/[. ]+$/g, "")

      .trim()

      .slice(0, 100)
  );
}

export function getResumeFilename(resume) {
  const name = sanitizeFilename(resume?.personalInfo?.fullName);

  const title = sanitizeFilename(resume?.title);

  let filename = [name, title].filter(Boolean).join("_");

  if (!filename) {
    filename = "Professional_Resume";
  }

  // Avoid reserved Windows filenames.

  if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(filename)) {
    filename = `Resume_${filename}`;
  }

  return filename;
}
