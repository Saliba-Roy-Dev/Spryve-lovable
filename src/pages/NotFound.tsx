import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

const NotFound = () => {
  const location = useLocation();
  const { t } = useLanguage();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-6xl font-bold mb-4 bg-gradient-primary bg-clip-text text-transparent">404</h1>
        <p className="text-xl text-muted-foreground mb-2">{t("error.404.title")}</p>
        <p className="text-muted-foreground mb-6">{t("error.404.body")}</p>
        <Button asChild className="bg-gradient-primary hover:shadow-glow">
          <Link to="/">{t("common.backToHome")}</Link>
        </Button>
      </div>
    </div>
  );
};

export default NotFound;
