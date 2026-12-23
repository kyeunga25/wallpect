import { Code2, Languages, Menu, ShieldCheck, X } from "lucide-react";
import { useRef, useState } from "react";
import { useI18n, type Locale } from "../../i18n/i18n";
import { BrandMark } from "../preview/BrandMark";

export type InfoView = "about" | "devices" | "privacy" | "legal" | null;

export function Header({ onOpenInfo }: { onOpenInfo: (view: Exclude<InfoView, null>) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, setLocale, t } = useI18n();
  const menuButton = useRef<HTMLButtonElement>(null);
  const openInfo = (view: Exclude<InfoView, null>, trigger: HTMLButtonElement) => {
    // Give native dialogs a visible focus target even when clicks do not focus buttons.
    (menuOpen ? menuButton.current : trigger)?.focus({ preventScroll: true });
    setMenuOpen(false);
    onOpenInfo(view);
  };
  return (
    <header className="app-header">
      <button
        className="brand"
        type="button"
        onClick={(event) => openInfo("about", event.currentTarget)}
        aria-label={t("About Wallpect")}
      >
        <BrandMark />
        <span>Wallpect</span>
        <em>{t("Beta")}</em>
      </button>
      <nav
        id="primary-navigation"
        className={menuOpen ? "is-open" : ""}
        aria-label={t("Primary navigation")}
      >
        <button type="button" onClick={(event) => openInfo("about", event.currentTarget)}>
          {t("About")}
        </button>
        <button type="button" onClick={(event) => openInfo("devices", event.currentTarget)}>
          {t("Device data")}
        </button>
        <button type="button" onClick={(event) => openInfo("privacy", event.currentTarget)}>
          {t("Privacy")}
        </button>
        <button type="button" onClick={(event) => openInfo("legal", event.currentTarget)}>
          {t("Legal & data")}
        </button>
        <a href="https://github.com/kyeunga25/wallpect" target="_blank" rel="noreferrer">
          GitHub <Code2 size={15} />
        </a>
      </nav>
      <div className="local-status">
        <ShieldCheck size={17} />
        <span>{t("Processed locally in your browser")}</span>
        <i />
      </div>
      <label className="language-switcher">
        <Languages size={16} aria-hidden="true" />
        <span className="visually-hidden">{t("Language")}</span>
        <select
          aria-label={t("Language")}
          value={locale}
          onChange={(event) => setLocale(event.target.value as Locale)}
        >
          <option value="zh-Hant">繁中</option>
          <option value="zh-Hans">简中</option>
          <option value="en">EN</option>
        </select>
      </label>
      <button
        type="button"
        ref={menuButton}
        className="menu-button"
        aria-label={menuOpen ? t("Close menu") : t("Open menu")}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  );
}
