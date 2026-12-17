const isEmpty = (value) => value == null || String(value).trim() === "";

export function validateEmail(value) {
  if (isEmpty(value)) return "";

  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return pattern.test(value.trim()) ? "" : "Enter a valid email address.";
}

export function validatePhone(value) {
  if (isEmpty(value)) return "";

  const text = value.trim();

  const validCharacters = /^\+?[\d\s()-]+$/.test(text);

  const digits = text.replace(/\D/g, "");

  if (!validCharacters || digits.length < 7 || digits.length > 15) {
    return "Enter a valid phone number with 7–15 digits.";
  }

  return "";
}

export function validateUrl(value, allowedDomain) {
  if (isEmpty(value)) return "";

  try {
    const text = value.trim();

    const url = new URL(
      /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`,
    );

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !url.hostname.includes(".")
    ) {
      return "Enter a valid website URL.";
    }

    if (allowedDomain) {
      const hostname = url.hostname.toLowerCase();

      const matches =
        hostname === allowedDomain || hostname.endsWith(`.${allowedDomain}`);

      if (!matches) {
        return `Enter a valid ${allowedDomain} URL.`;
      }
    }

    return "";
  } catch {
    return "Enter a valid website URL.";
  }
}

export function validateMonth(value) {
  if (isEmpty(value)) return "";

  const valid = /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

  return valid ? "" : "Enter a valid month and year.";
}

export function validateGrade(value, gradeType) {
  if (isEmpty(value)) return "";

  if (!gradeType) {
    return "Select a grade type.";
  }

  if (gradeType === "letter") {
    return /^[a-z][+-]?$/i.test(value.trim())
      ? ""
      : "Enter a valid letter grade, e.g. A+.";
  }

  const number = Number(String(value).trim().replace(/%$/, ""));

  const limits = {
    percentage: 100,
    cgpa: 10,
    gpa: 4,
  };

  const max = limits[gradeType];

  if (max === undefined) return "";

  if (!Number.isFinite(number) || number < 0 || number > max) {
    return `Grade must be between 0 and ${max}.`;
  }

  return "";
}

export function validateDateRange(startDate, endDate, isCurrent = false) {
  const errors = {};

  const startError = validateMonth(startDate);
  const endError = validateMonth(endDate);

  if (startError) {
    errors.startDate = startError;
  }

  if (!isCurrent && endError) {
    errors.endDate = endError;
  }

  if (
    !isCurrent &&
    startDate &&
    endDate &&
    !startError &&
    !endError &&
    endDate < startDate
  ) {
    errors.endDate = "End date cannot be before start date.";
  }

  return errors;
}

// Generic field validation

export function validateField(value, rules = {}) {
  if (rules.required && isEmpty(value)) {
    return rules.requiredMessage || "This field is required.";
  }

  if (isEmpty(value)) return "";

  const text = String(value);

  if (rules.maxLength && text.length > rules.maxLength) {
    return `Maximum ${rules.maxLength} characters allowed.`;
  }

  if (rules.minLength && text.trim().length < rules.minLength) {
    return `Enter at least ${rules.minLength} characters.`;
  }

  switch (rules.type) {
    case "email":
      return validateEmail(text);

    case "phone":
      return validatePhone(text);

    case "url":
      return validateUrl(text, rules.domain);

    case "month":
      return validateMonth(text);

    default:
      return "";
  }
}

export function validateResume(resume) {
  const errors = {};

  const info = resume.personalInfo ?? {};

  const addError = (path, message) => {
    if (message) {
      errors[path] = message;
    }
  };

  // Personal Information

  addError(
    "personalInfo.fullName",
    validateField(info.fullName, {
      required: true,
    }),
  );

  addError(
    "personalInfo.email",
    validateField(info.email, {
      required: true,
      type: "email",
    }),
  );

  addError(
    "personalInfo.phone",
    validateField(info.phone, {
      required: true,
      type: "phone",
    }),
  );

  addError("personalInfo.githubUrl", validateUrl(info.githubUrl, "github.com"));

  addError(
    "personalInfo.linkedinUrl",
    validateUrl(info.linkedinUrl, "linkedin.com"),
  );

  addError("personalInfo.portfolioUrl", validateUrl(info.portfolioUrl));

  // Repeatable Section Rules

  const sectionRules = {
    education: ["institution", "degree"],

    experience: ["company", "jobTitle"],

    projects: ["title"],

    certifications: ["name", "issuer"],

    achievements: ["title"],

    languages: ["name", "proficiency"],
  };

  for (const [section, requiredFields] of Object.entries(sectionRules)) {
    const items = resume[section] ?? [];

    // Hidden sections are not exported

    if (resume.hiddenSections?.includes(section)) {
      continue;
    }

    for (const item of items) {
      const prefix = `${section}.${item.id}`;

      for (const field of requiredFields) {
        addError(
          `${prefix}.${field}`,
          validateField(item[field], {
            required: true,
          }),
        );
      }

      // Date validation

      if (["education", "experience", "projects"].includes(section)) {
        const dateErrors = validateDateRange(
          item.startDate,
          item.endDate,
          item.isCurrent,
        );

        for (const [field, message] of Object.entries(dateErrors)) {
          addError(`${prefix}.${field}`, message);
        }
      }

      // Education grade

      if (section === "education") {
        addError(
          `${prefix}.grade`,
          validateGrade(
            item.grade,
            item.gradeType === "%" ? "percentage" : item.gradeType,
          ),
        );
      }

      // Project links

      if (section === "projects") {
        addError(
          `${prefix}.githubUrl`,
          validateUrl(item.githubUrl, "github.com"),
        );

        addError(`${prefix}.liveUrl`, validateUrl(item.liveUrl));
      }

      // Certification date and link

      if (section === "certifications") {
        const dateErrors = validateDateRange(item.issueDate, item.expiryDate);

        addError(`${prefix}.issueDate`, dateErrors.startDate);

        addError(`${prefix}.expiryDate`, dateErrors.endDate);

        addError(`${prefix}.credentialUrl`, validateUrl(item.credentialUrl));
      }

      if (section === "achievements") {
        addError(`${prefix}.date`, validateMonth(item.date));
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,

    errors,

    errorCount: Object.keys(errors).length,
  };
}
