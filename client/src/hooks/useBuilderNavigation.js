import {
  useState,
} from "react";

import {
  getBuilderSections,
} from "../utils/builderUtils.js";

const useBuilderNavigation = (resume) => {
  const sections = getBuilderSections(resume);

  const [selectedId, setSelectedId] =
    useState("personalInfo");

  const [mobileTab, setMobileTab] =
    useState("editor");

  const activeSection =
    sections.find(
      (section) => section.id === selectedId
    ) ?? sections[0];

  const activeIndex = sections.findIndex(
    (section) =>
      section.id === activeSection?.id
  );

  const isFirstSection = activeIndex <= 0;

  const isLastSection =
    activeIndex === sections.length - 1;

  const selectSection = (id) => {
    if (!sections.some((item) => item.id === id)) {
      return;
    }

    setSelectedId(id);
    setMobileTab("editor");
  };

  const nextSection = () => {
    if (!isLastSection) {
      selectSection(
        sections[activeIndex + 1].id
      );
    }
  };

  const previousSection = () => {
    if (!isFirstSection) {
      selectSection(
        sections[activeIndex - 1].id
      );
    }
  };

  return {
    sections,
    activeSection,
    activeIndex,
    isFirstSection,
    isLastSection,

    mobileTab,
    setMobileTab,

    selectSection,
    nextSection,
    previousSection,
  };
};

export default useBuilderNavigation;