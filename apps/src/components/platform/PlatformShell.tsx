"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Building2, PanelsTopLeft, Images, Inbox, LayoutDashboard, LogOut, Menu, Moon, Newspaper, Package, Shield, Sun, Users, X } from "lucide-react";
import { clearSession, getCurrentUser, getStoredSession, saveSession } from "@/features/auth/auth-service";
import type { AuthSession } from "@/features/auth/types";
import { warmCrmCache } from "@/lib/warm-crm-cache";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/leads", label: "Contacto", icon: Inbox },
  { href: "/catalog-products", label: "Productos y planes", icon: Package },
  { href: "/carousel", label: "Carrusel", icon: Images },
  { href: "/institutional-content", label: "Contenido institucional", icon: PanelsTopLeft },
  { href: "/companies", label: "Companias", icon: Building2 },
  { href: "/posts", label: "Publicaciones", icon: Newspaper },
  { href: "/users", label: "Usuarios", icon: Users },
  { href: "/roles", label: "Roles", icon: Shield }
] as const;

export function PlatformShell({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isThemeReady, setIsThemeReady] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    setIsThemeReady(true);
  }, []);

  useEffect(() => {
    navigation.forEach((item) => {
      router.prefetch(item.href);
    });
  }, [router]);

  useEffect(() => {
    const storedSession = getStoredSession();

    if (!storedSession) {
      setSession(null);
      setIsReady(true);
      router.replace("/login");
      return;
    }

    // Resolve current grants before mounting permission-dependent CRM screens.
    let cancelled = false;

    getCurrentUser(storedSession.token)
      .then((user) => {
        if (cancelled) {
          return;
        }

        const refreshedSession = {
          token: storedSession.token,
          user
        };
        saveSession(refreshedSession);
        setSession(refreshedSession);
        setIsReady(true);
        warmCrmCache(refreshedSession.token);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        clearSession();
        setSession(null);
        router.replace("/login");
      });

    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleLogout = () => {
    clearSession();
    setSession(null);
    router.replace("/login");
  };

  const isDark = theme !== "light";

  if (!isReady || !session) {
    return (
      <main className="grid min-h-screen place-items-center bg-background">
        <div className="rounded-lg border border-border bg-card px-5 py-4 text-sm font-semibold text-muted-foreground">
          Cargando plataforma...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-muted/40">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[280px_1fr]">
        {mobileNavOpen ? (
          <button
            type="button"
            aria-label="Cerrar menú de navegación"
            className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
            onClick={() => setMobileNavOpen(false)}
          />
        ) : null}
        <aside className={`fixed inset-y-0 left-0 z-50 flex w-[min(86vw,320px)] flex-col border-r border-border bg-card shadow-2xl transition-transform duration-200 lg:static lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:shadow-none ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between border-b border-border px-6 py-7">
            <div>
              <p className="text-xl font-black text-foreground">Dyxerplat</p>
              <p className="mt-2 text-xs font-bold uppercase tracking-[0.2em] text-secondary">CRM</p>
            </div>
            <button
              type="button"
              className="rounded-md border border-border p-2 text-foreground lg:hidden"
              aria-label="Cerrar menú de navegación"
              onClick={() => setMobileNavOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4">
            {navigation.filter(item=>item.href!=="/institutional-content"||session.user.permissions.includes("institutional:read")).map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);

              return (
                <Link
                  key={href}
                  href={href}
                  prefetch
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold transition ${
                    isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0">
          <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-border bg-background px-5 py-4 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground lg:hidden"
                aria-label="Abrir menú de navegación"
                aria-expanded={mobileNavOpen}
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-foreground">
                  {session.user.firstName} {session.user.lastName}
                </p>
                <p className="hidden truncate text-xs text-muted-foreground sm:block">{session.user.email}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setTheme(isDark ? "light" : "dark")}
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border bg-card text-foreground transition hover:bg-muted"
                aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
                title={isDark ? "Modo claro" : "Modo oscuro"}
              >
                {isThemeReady ? (
                  isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 opacity-0" />
                )}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center rounded-md border border-border bg-card px-3 py-2 text-sm font-bold text-foreground transition hover:bg-muted"
              >
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </header>

          <div className="min-w-0 space-y-6 p-5 sm:p-7 lg:p-9">{children}</div>
        </section>
      </div>
    </main>
  );
}
