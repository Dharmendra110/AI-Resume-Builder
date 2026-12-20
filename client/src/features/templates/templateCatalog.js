import { TEMPLATES, TEMPLATE_CATEGORIES } from "../../constants/templates.js";

const categories = new Set(TEMPLATE_CATEGORIES.filter((item) => item.value !== "all").map((item) => item.value));
const supported = new Map(TEMPLATES.map((item) => [item.id, item]));
const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max;

// Server owns catalog metadata, bundled renderer owns supported IDs and colors.
// Reject malformed/partial catalogs so one broken response cannot hide a layout.
export function normalizeTemplateCatalog(items) {
  if (!Array.isArray(items) || items.length !== supported.size) throw new Error("Invalid template catalog.");
  const byId = new Map();
  for (const item of items) {
    if (!item || !supported.has(item.id) || byId.has(item.id) ||
        !text(item.name, 100) || !text(item.description, 1000) ||
        !categories.has(item.category) || !Array.isArray(item.recommendedFor) ||
        item.recommendedFor.length > 10 || !item.recommendedFor.every((role) => text(role, 100)) ||
        typeof item.atsFriendly !== "boolean") {
      throw new Error("Invalid template catalog entry.");
    }
    byId.set(item.id, {
      id: item.id, name: item.name, description: item.description,
      category: item.category, recommendedFor: [...item.recommendedFor],
      atsFriendly: item.atsFriendly, accentColor: supported.get(item.id).accentColor,
    });
  }
  return TEMPLATES.map(({ id }) => byId.get(id));
}
