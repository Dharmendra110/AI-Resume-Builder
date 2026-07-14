const Button = ({ children, onClick, className }) => {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl cursor-pointer bg-blue-600 hover:bg-blue-700 text-white ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;