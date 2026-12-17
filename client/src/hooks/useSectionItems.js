import useResume from "./useResume.js";

import {
  FORM_LIMITS,
} from "../constants/formOptions.js";

const useSectionItems = (section) => {
  const {
    resume,
    addSectionItem,
    updateSectionItem,
    deleteSectionItem,
    reorderSectionItems,
  } = useResume();

  const items = Array.isArray(resume[section])
    ? resume[section]
    : [];

  const limit =
    FORM_LIMITS[section] ?? 20;

  const canAdd = items.length < limit;

  const add = (values = {}) => {
    if (!canAdd) return null;

    return addSectionItem(
      section,
      values
    );
  };

  const update = (id, changes) => {
    updateSectionItem(
      section,
      id,
      changes
    );
  };

  const remove = (id) => {
    deleteSectionItem(
      section,
      id
    );
  };

  const moveUp = (index) => {
    if (index <= 0) return;

    reorderSectionItems(
      section,
      index,
      index - 1
    );
  };

  const moveDown = (index) => {
    if (index >= items.length - 1) return;

    reorderSectionItems(
      section,
      index,
      index + 1
    );
  };

  return {
    items,
    limit,
    canAdd,

    add,
    update,
    remove,
    moveUp,
    moveDown,
  };
};

export default useSectionItems;