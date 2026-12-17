import cn from "../../../utils/cn.js";

const FormGrid = ({ children, className, columns = 2 }) => (
  <div
    className={cn(
      "grid min-w-0 grid-cols-1 items-start gap-x-4 gap-y-4",
      "[&>*]:min-w-0",

      columns === 2 && "@min-[480px]:grid-cols-2",

      className,
    )}
  >
    {children}
  </div>
);

export default FormGrid;
