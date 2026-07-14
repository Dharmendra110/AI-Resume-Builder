import { useContext } from "react";
import { TemplateContext } from "../context/TemplateContext";

const TemplatesPage = () => {
  const { setTemplate } = useContext(TemplateContext);

  return (
    <div className="p-10 grid grid-cols-3 gap-5">
      <div
        onClick={() => setTemplate("template1")}
        className="border p-5 cursor-pointer"
      >
        Template 1
      </div>

      <div
        onClick={() => setTemplate("template2")}
        className="border p-5 cursor-pointer"
      >
        Template 2
      </div>
    </div>
  );
};

export default TemplatesPage;