import { Link } from "react-router";

import {
  ArrowUpRight,
} from "lucide-react";

import Logo from "./Logo.jsx";
import Container from "./Container.jsx";

import {
  APP_NAME,
  FOOTER_GROUPS,
} from "../../constants/landingContent.js";

const FooterLink = ({
  link,
}) => {
  const className =
    "text-sm text-slate-500 transition-colors hover:text-indigo-600";

  if (link.to) {
    return (
      <Link
        to={link.to}
        className={className}
      >
        {link.label}
      </Link>
    );
  }

  return (
    <a
      href={link.href}
      className={className}
    >
      {link.label}
    </a>
  );
};

const Footer = () => {
  const currentYear =
    new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-50">

      <Container className="pt-14">

        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}

          <div className="sm:col-span-2">

            <Logo />

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-500">
              Build professional resumes with
              intelligent writing assistance,
              modern designs and a simple
              resume-building experience.
            </p>

            <Link
              to="/homepage"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Start building your resume

              <ArrowUpRight size={16} />
            </Link>

          </div>

          {/* Footer Navigation */}

          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>

              <h3 className="mb-5 text-sm font-semibold text-slate-900">
                {group.title}
              </h3>

              <ul className="space-y-3">

                {group.links.map((link) => (
                  <li key={link.label}>

                    <FooterLink
                      link={link}
                    />

                  </li>
                ))}

              </ul>

            </div>
          ))}

        </div>

        {/* Bottom Footer */}

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-200 py-6 sm:flex-row">

          <p className="text-center text-xs text-slate-500">
            © {currentYear} {APP_NAME}.
            All rights reserved.
          </p>

          <p className="text-center text-xs text-slate-500">
            Build your resume. Build your future.
          </p>

        </div>

      </Container>
    </footer>
  );
};

export default Footer;