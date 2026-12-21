import { Component } from "react";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import EmptyState from "./empty-state";
import { useT } from "@/i18n";

function ErrorFallback() {
  const { t } = useT();
  return (
    <EmptyState
      icon={TriangleAlert}
      tone="red"
      title={t("common.somethingWrong")}
      description={t("pages.errorText")}
      className="min-h-[60vh]"
      action={
        <Button onClick={() => window.location.reload()}>
          <RefreshCw /> {t("common.refresh")}
        </Button>
      }
    />
  );
}

/** Stops one broken component (or a failed lazy chunk after a deploy) from blanking the whole app. */
class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    // A new deploy removed the old chunk: reload once to fetch the new build.
    if (/Failed to fetch dynamically imported module|Importing a module script failed/i.test(error?.message)) {
      if (!sessionStorage.getItem("chunk-reload")) {
        sessionStorage.setItem("chunk-reload", "1");
        window.location.reload();
      }
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return <ErrorFallback />;
  }
}

export default ErrorBoundary;
