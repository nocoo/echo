import { ContentIsland, SidebarDrawer, SidebarProvider, toast } from "@nocoo/basalt";
import { AppHeader, AppHeaderMenuButton, ProjectLinks } from "@nocoo/basalt/components/app-header";
import { AppMain, AppShell, AppSkipLink } from "@nocoo/basalt/components/app-shell";
import { LoadingScreen } from "@nocoo/basalt/components/loading-screen";
import { ThemeToggle } from "@nocoo/basalt/components/theme-toggle";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router";

import { IslandSkeleton } from "../components/island-skeleton";
import { Logo } from "../components/Logo";
import type { MeResponse } from "../lib/api";
import { apiClient, describeError } from "../lib/api";
import { resolvePageContext } from "../lib/navigation";
import { useIsMobile } from "../lib/use-is-mobile";
import { AppSidebar } from "./AppSidebar";
import { MobileNavProvider, useMobileNav } from "./mobile-nav-context";

type AuthState = "loading" | "anonymous" | "authenticated";

function AppFrameShell() {
  const [auth, setAuth] = useState<AuthState>("loading");
  const [user, setUser] = useState<MeResponse | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const { mobileOpen, setMobileOpen } = useMobileNav();
  const isMobile = useIsMobile();
  const location = useLocation();
  const navigate = useNavigate();
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawerId = useId();
  const page = resolvePageContext(location.pathname);

  const allBreadcrumbs = [{ label: "首页", href: "/" }, ...page.breadcrumbs];
  const headerBreadcrumbs = isMobile ? allBreadcrumbs.slice(-1) : allBreadcrumbs;

  useEffect(() => {
    let active = true;
    void apiClient
      .me()
      .then((me) => {
        if (!active) return;
        setUser(me);
        setAuth(me.authenticated ? "authenticated" : "anonymous");
      })
      .catch(() => {
        if (active) setAuth("anonymous");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    apiClient.setUnauthorizedHandler(() => setAuth("anonymous"));
    return () => apiClient.setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await apiClient.logout();
      setUser(null);
      setAuth("anonymous");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.danger("退出失败", {
        description: describeError(error),
        action: { label: "重试", onClick: () => void logout() },
      });
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSignOut = () => {
    if (!loggingOut) void logout();
  };

  if (auth === "loading") {
    return <LoadingScreen label="校验会话" mark={<Logo size="lg" />} />;
  }

  if (auth === "anonymous") {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppShell>
      <AppSkipLink>跳到主内容</AppSkipLink>

      <div className="hidden md:flex">
        <SidebarProvider storageKey="echo:sidebar-collapsed">
          <AppSidebar user={user} onSignOut={handleSignOut} />
        </SidebarProvider>
      </div>

      <SidebarDrawer
        id={drawerId}
        open={mobileOpen}
        onOpenChange={setMobileOpen}
        returnFocusRef={menuButton}
        title="导航菜单"
        description="浏览 Echo 管理台页面"
      >
        <AppSidebar
          variant="mobile"
          user={user}
          onSignOut={handleSignOut}
          onNavigate={() => setMobileOpen(false)}
          onDismiss={() => setMobileOpen(false)}
        />
      </SidebarDrawer>

      <AppMain>
        <AppHeader
          density={isMobile ? "compact" : "default"}
          leading={
            <AppHeaderMenuButton
              ref={menuButton}
              className="md:hidden"
              label="打开导航菜单"
              aria-controls={drawerId}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            />
          }
          breadcrumbs={headerBreadcrumbs}
          breadcrumbsLabel="面包屑导航"
          title={page.title}
          titleAs="span"
          actions={
            <>
              <ProjectLinks github="nocoo/echo" hexly="echo" name="Echo" />
              <ThemeToggle
                aria-label="切换主题"
                labels={{
                  light: "切换为浅色主题",
                  dark: "切换为深色主题",
                  system: "切换为跟随系统主题",
                }}
              />
            </>
          }
        />
        <ContentIsland>
          <Suspense fallback={<IslandSkeleton variant={page.variant} />}>
            <Outlet />
          </Suspense>
        </ContentIsland>
      </AppMain>
    </AppShell>
  );
}

export function AppFrame() {
  return (
    <MobileNavProvider>
      <AppFrameShell />
    </MobileNavProvider>
  );
}
