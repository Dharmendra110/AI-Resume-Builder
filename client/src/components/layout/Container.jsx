import cn from "../../utils/cn.js";

const Container = ({
  children,
  className,
  as: Component = "div",
  ...props
}) => {
  return (
    <Component
      {...props}
      className={cn(
        "mx-auto w-full max-w-7xl",
        "px-4 sm:px-6 lg:px-8",
        className
      )}
    >
      {children}
    </Component>
  );
};

export default Container;