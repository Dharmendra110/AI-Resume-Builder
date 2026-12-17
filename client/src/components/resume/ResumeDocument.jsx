import {
  sanitizeCustomization,
} from "../../utils/customizationUtils.js";

const getDocumentStyles = (
  customization
) => {
  const settings =
    sanitizeCustomization(
      customization
    );

  return {
    "--resume-font-family":
      `"${settings.fontFamily}", Arial, sans-serif`,

    "--resume-font-size":
      `${settings.fontSize}pt`,

    "--resume-accent":
      settings.accentColor,

    "--resume-line-height":
      settings.lineHeight,

    "--resume-section-spacing":
      `${settings.sectionSpacing}pt`,

    "--resume-page-margin":
      `${settings.pageMargin}mm`,
  };
};

const ResumeDocument = ({
  resume,
  variant = "classic",
  children,
}) => {
  const styles =
    getDocumentStyles(
      resume.customization
    );

  return (
    <article
      className={`resume-document resume-${variant}`}

      data-resume-document=""

      style={styles}

      aria-label="Resume document"
    >

      {children}

    </article>
  );
};

export default ResumeDocument;