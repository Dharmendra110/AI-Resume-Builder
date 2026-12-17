export function isValidUUID(value) {
  return (
    typeof value === "string" &&

    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      .test(value)
  );
}


export function isValidEmail(value) {
  if (typeof value !== "string") {
    return false;
  }

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    .test(value);
}


export function isValidOptionalEmail(value) {
  return value === "" ||
    isValidEmail(value);
}


export function isValidOptionalPhone(value) {
  if (value === "") {
    return true;
  }

  if (typeof value !== "string") {
    return false;
  }

  if (!/^\+?[\d\s()-]+$/.test(value)) {
    return false;
  }

  const digits =
    value.replace(/\D/g, "");

  return (
    digits.length >= 7 &&
    digits.length <= 15
  );
}


export function isValidMonth(value) {
  if (value === "") {
    return true;
  }

  return (
    typeof value === "string" &&

    /^\d{4}-(0[1-9]|1[0-2])$/
      .test(value)
  );
}


export function isValidHttpUrl(value) {
  if (value === "") {
    return true;
  }

  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);

    return (
      ["http:", "https:"]
        .includes(url.protocol) &&

      !url.username &&
      !url.password
    );

  } catch {
    return false;
  }
}


export function isValidDomainUrl(
  value,
  domain
) {
  if (value === "") {
    return true;
  }

  if (!isValidHttpUrl(value)) {
    return false;
  }

  const hostname =
    new URL(value).hostname.toLowerCase();

  return (
    hostname === domain ||

    hostname.endsWith(
      `.${domain}`
    )
  );
}


export function isValidHexColor(value) {
  return (
    typeof value === "string" &&

    /^#[0-9a-f]{6}$/i.test(value)
  );
}


export function isValidDateRange(
  startDate,
  endDate
) {
  if (!startDate || !endDate) {
    return true;
  }

  return endDate >= startDate;
}


export function hasUniqueValues(values) {
  if (!Array.isArray(values)) {
    return false;
  }

  return new Set(values).size ===
    values.length;
}


export function hasUniqueItemIds(items) {
  if (!Array.isArray(items)) {
    return false;
  }

  const ids = items.map(
    (item) => item.id
  );

  return hasUniqueValues(ids);
}