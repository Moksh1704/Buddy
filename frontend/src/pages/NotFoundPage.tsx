import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center py-24 text-center">
      <p className="font-mono text-sm text-tertiary">404</p>
      <h1 className="mt-2 text-lg font-semibold text-primary">Page not found</h1>
      <p className="mt-1 text-sm text-secondary">
        The page you're looking for doesn't exist or has moved.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="secondary">Back to overview</Button>
      </Link>
    </div>
  );
}
