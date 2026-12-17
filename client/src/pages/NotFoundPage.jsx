import { ArrowLeft, FileQuestion } from "lucide-react";
import { Link } from "react-router";

const NotFoundPage = () => {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md text-center">

        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-light">
          <FileQuestion
            size={38}
            className="text-primary"
          />
        </div>

        <h1 className="text-7xl font-extrabold text-primary">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-heading">
          Page not found
        </h2>

        <p className="mt-3 leading-relaxed text-muted">
          The page you are looking for does not exist
          or may have been moved.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

      </div>
    </main>
  );
};

export default NotFoundPage;