import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  Globe,
  BriefcaseBusiness,
} from "lucide-react";

import Input from "../../common/Input.jsx";

import FormGrid from "../fields/FormGrid.jsx";

import useResume from "../../../hooks/useResume.js";

import useFormValidation from "../../../hooks/useFormValidation.js";

import { FORM_LIMITS } from "../../../constants/formOptions.js";
const rules = {
  fullName: {
    required: true,
    maxLength: 100,
  },

  jobTitle: {
    maxLength: 100,
  },

  email: {
    required: true,
    type: "email",
    maxLength: 150,
  },

  phone: {
    required: true,
    type: "phone",
    maxLength: 25,
  },

  location: {
    maxLength: 100,
  },

  githubUrl: {
    type: "url",
    domain: "github.com",
    maxLength: FORM_LIMITS.urlLength,
  },

  linkedinUrl: {
    type: "url",
    domain: "linkedin.com",
    maxLength: FORM_LIMITS.urlLength,
  },

  portfolioUrl: {
    type: "url",
    maxLength: FORM_LIMITS.urlLength,
  },
};

const PersonalInfoForm = () => {
  const { resume, updatePersonalInfo } = useResume();

  const info = resume.personalInfo;

  const { touch, getError } = useFormValidation(info, rules);

  const bindField = (name) => ({
    name,

    value: info[name] ?? "",

    error: getError(name),

    required: rules[name]?.required ?? false,

    maxLength: rules[name]?.maxLength,

    onBlur: () => touch(name),

    onChange: (event) => updatePersonalInfo(name, event.target.value),
  });

  return (
    <div className="@container space-y-6">
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-800">
          Basic Information
        </h2>

        <FormGrid>
          <Input
            {...bindField("fullName")}
            label="Full Name"
            placeholder="Alex Morgan"
            autoComplete="name"
            leftIcon={<UserRound size={16} />}
          />

          <Input
            {...bindField("jobTitle")}
            label="Professional Title"
            placeholder="Full Stack Developer"
            leftIcon={<BriefcaseBusiness size={16} />}
          />

          <Input
            {...bindField("email")}
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            leftIcon={<Mail size={16} />}
          />

          <Input
            {...bindField("phone")}
            label="Phone Number"
            type="tel"
            autoComplete="tel"
            placeholder="+91 9876543210"
            leftIcon={<Phone size={16} />}
          />
        </FormGrid>

        <Input
          {...bindField("location")}
          label="Location"
          placeholder="Hyderabad, India"
          helperText="City and country are usually sufficient."
          leftIcon={<MapPin size={16} />}
        />
      </div>

      <div className="space-y-4 border-t border-slate-200 pt-6">
        <h2 className="text-sm font-semibold text-slate-800">
          Professional Links
        </h2>

        <Input
          {...bindField("githubUrl")}
          label="GitHub Profile"
          type="text"
          inputMode="url"
          placeholder="https://github.com/username"
          leftIcon={<Github size={16} />}
        />

        <Input
          {...bindField("linkedinUrl")}
          label="LinkedIn Profile"
          type="text"
          inputMode="url"
          placeholder="https://linkedin.com/in/username"
          leftIcon={<Linkedin size={16} />}
        />

        <Input
          {...bindField("portfolioUrl")}
          label="Portfolio Website"
          type="text"
          inputMode="url"
          placeholder="https://yourportfolio.com"
          leftIcon={<Globe size={16} />}
        />
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4">
        <p className="text-xs leading-relaxed text-indigo-700">
          Use a professional email address and ensure that your contact details
          and profile links are accurate.
        </p>
      </div>
    </div>
  );
};

export default PersonalInfoForm;
