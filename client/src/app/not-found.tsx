import { ErrorView } from "@/components/error-view";

export default function NotFound() {
  return (
    <ErrorView
      code="404"
      title="Page not found"
      message="The page you are looking for doesn't exist or has been moved."
    />
  );
}