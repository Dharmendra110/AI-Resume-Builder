export const validateField = (name, value, index = null, completeState = {}) => {
  switch (name) {
    case "fullName":
      if (!value || value.trim() === "") return "Name is required";
      if (value.length < 3) return "Name must be at least 3 characters";
      if (value.length > 30) return "Name must be under 30 characters";
      return "";

    case "email":
      if (!value || value.trim() === "") return "Email is required";
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "Enter a valid email address";

    case "phone":
      if (!value || value.trim() === "") return "Phone number is required";
      return /^[0-9]{10}$/.test(value.replace(/[- ]/g, "")) ? "" : "Phone number must be 10 digits";

    case "githubURL":
      if (!value || value.trim() === "") return "";
      return /^(https?:\/\/)?(www\.)?github\.com\/[A-Za-z0-9_-]+\/?$/.test(value)
        ? ""
        : "Enter a valid GitHub URL";

    case "linkedinURL":
      if (!value || value.trim() === "") return "";
      return /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/.test(value)
        ? ""
        : "Enter a valid LinkedIn URL";

    case "school":
      return !value || value.trim() === "" ? "School/College name is required" : "";

    case "degree":
      return !value || value.trim() === "" ? "Degree/Field is required" : "";

    case "percentage": {
      if (!value || String(value).trim() === "") return "Score is required";
      const num = Number(value);
      if (isNaN(num) || num < 0 || num > 100) return "Enter valid CGPA (0-10) or % (0-100)";
      return "";
    }

    case "company":
      return !value || value.trim() === "" ? "Company name is required" : "";

    case "designation":
      return !value || value.trim() === "" ? "Designation is required" : "";

    case "title":
      return !value || value.trim() === "" ? "Project title is required" : "";

    default:
      return "";
  }
};