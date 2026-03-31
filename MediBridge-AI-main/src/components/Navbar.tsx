import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { Heart, Globe, Wifi, Menu, X, FlaskConical } from "lucide-react";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { language, setLanguage, lowBandwidth, setLowBandwidth, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const langLabel: Record<string, string> = { en: "EN", hi: "हि", mr: "म" };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold">
          <Heart className="h-6 w-6 text-primary" fill="currentColor" />
          <span className="health-gradient-text">MediBridge AI</span>
        </Link>

        {/* Desktop controls */}
        <div className="hidden items-center gap-4 md:flex">
          {/* Language */}
          <div className="flex items-center gap-1 rounded-full border bg-muted/50 p-0.5">
            {(["en", "hi", "mr"] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLanguage(l)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  language === l ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {langLabel[l]}
              </button>
            ))}
          </div>

          {/* Low bandwidth */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Wifi className="h-3.5 w-3.5" />
            <span>{t("lowBandwidth")}</span>
            <Switch checked={lowBandwidth} onCheckedChange={setLowBandwidth} className="scale-75" />
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to={user?.role === "doctor" ? "/doctor-dashboard" : "/patient-dashboard"}
                className="text-sm font-medium text-foreground hover:text-primary"
              >
                {t("nav.dashboard")}
              </Link>
              <button onClick={logout} className="text-sm text-muted-foreground hover:text-destructive">
                {t("nav.logout")}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="rounded-lg px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted">
                {t("landing.login")}
              </Link>
              <Link to="/signup" className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:opacity-90">
                {t("landing.signup")}
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t bg-card p-4 md:hidden">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <div className="flex gap-1">
                {(["en", "hi", "mr"] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => { setLanguage(l); setMobileOpen(false); }}
                    className={`rounded-full px-3 py-1 text-sm ${
                      language === l ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {langLabel[l]}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{t("lowBandwidth")}</span>
              <Switch checked={lowBandwidth} onCheckedChange={setLowBandwidth} />
            </div>
            {isAuthenticated ? (
              <>
                <Link to={user?.role === "doctor" ? "/doctor-dashboard" : "/patient-dashboard"} onClick={() => setMobileOpen(false)} className="text-sm font-medium">
                  {t("nav.dashboard")}
                </Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="text-left text-sm text-destructive">
                  {t("nav.logout")}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="text-sm font-medium">{t("landing.login")}</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="text-sm font-medium text-primary">{t("landing.signup")}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
