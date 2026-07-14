const TemplateTwo = ({ data }) => {
  return (
    <div className="p-5 bg-gray-100">
      <h1 className="text-2xl font-bold text-center">
        {data.personalInfo.fullName}
      </h1>
      {/* different layout */}
    </div>
  );
};

export default TemplateTwo;