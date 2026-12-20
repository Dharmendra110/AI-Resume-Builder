import { useCallback, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useEditorScope } from "./useEditorState.js";
import { selectBuilderSections } from "../features/builder/builderSelectors.js";

// Depends only on section layout/type rather than every resume keystroke.
export default function useBuilderNavigation() {
  const { editorId } = useEditorScope();
  const sections = useSelector((state) =>
    selectBuilderSections(state, editorId),
  );
  const [selectedId, setSelectedId] = useState("personalInfo");
  const [mobileTab, setMobileTab] = useState("editor");
  const activeSection =
    sections.find((section) => section.id === selectedId) ?? sections[0];
  const activeIndex = sections.findIndex(
    (section) => section.id === activeSection?.id,
  );
  const isFirstSection = activeIndex <= 0;
  const isLastSection = activeIndex === sections.length - 1;

  const selectSection = useCallback(
    (id) => {
      if (!sections.some((item) => item.id === id)) return;
      setSelectedId(id);
      setMobileTab("editor");
    },
    [sections],
  );
  const nextSection = useCallback(() => {
    if (!isLastSection && sections[activeIndex + 1])
      selectSection(sections[activeIndex + 1].id);
  }, [activeIndex, isLastSection, sections, selectSection]);
  const previousSection = useCallback(() => {
    if (!isFirstSection) selectSection(sections[activeIndex - 1].id);
  }, [activeIndex, isFirstSection, sections, selectSection]);

  const formNavigation = useMemo(
    () => ({
      sections,
      activeSection,
      activeIndex,
      isFirstSection,
      isLastSection,
      selectSection,
      nextSection,
      previousSection,
    }),
    [
      sections,
      activeSection,
      activeIndex,
      isFirstSection,
      isLastSection,
      selectSection,
      nextSection,
      previousSection,
    ],
  );

  return useMemo(
    () => ({
      ...formNavigation,
      formNavigation,
      mobileTab,
      setMobileTab,
    }),
    [formNavigation, mobileTab],
  );
}
