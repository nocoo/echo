import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Sidebar,
  SidebarBrand,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarItem,
  SidebarNav,
  SidebarToggle,
  SidebarUser,
} from "@nocoo/basalt";
import { Boxes, KeyRound, Search, Wrench } from "@nocoo/basalt/icons";
import { useLocation } from "react-router";

import { Logo } from "../components/Logo";
import type { MeResponse } from "../lib/api";
import { isActivePath, NAV_GROUPS, resolveDisplayUser, SITE_NAME } from "../lib/navigation";

const NAV_ICONS: Record<string, typeof Boxes> = {
  "/": Boxes,
  "/lookup": Search,
  "/tools": Wrench,
  "/keys": KeyRound,
};

function iconFor(href: string) {
  return NAV_ICONS[href] ?? Boxes;
}

export interface AppSidebarProps {
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
  onDismiss?: () => void;
  user: MeResponse | null;
  onSignOut: () => void;
}

function EchoSidebarBody({ variant, onNavigate, onDismiss, user, onSignOut }: AppSidebarProps) {
  const location = useLocation();
  const display = resolveDisplayUser(user?.name ?? null, user?.email ?? null);
  const name = display.label;
  const email = user?.email?.trim() ?? "";

  const avatar = (
    <Avatar>
      {user?.picture ? <AvatarImage src={user.picture} alt="" /> : null}
      <AvatarFallback className="text-basalt-sm">{display.initials}</AvatarFallback>
    </Avatar>
  );

  return (
    <>
      <SidebarHeader>
        <SidebarBrand
          logo={<Logo size="sidebar" />}
          name={SITE_NAME}
          version={`v${__ECHO_VERSION__}`}
          action={
            variant === "mobile" ? (
              <SidebarToggle
                mode="dismiss"
                dismissLabel="关闭导航菜单"
                {...(onDismiss ? { onDismiss } : {})}
              />
            ) : (
              <SidebarToggle expandLabel="展开侧边栏" collapseLabel="收起侧边栏" />
            )
          }
        />
      </SidebarHeader>

      <SidebarNav aria-label="主导航">
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} label={group.label}>
            {group.items.map((item) => {
              const Icon = iconFor(item.href);
              return (
                <SidebarItem
                  key={item.href}
                  href={item.href}
                  active={isActivePath(location.pathname, item.href)}
                  icon={<Icon strokeWidth={1.5} aria-hidden="true" />}
                  label={item.label}
                  onClick={onNavigate}
                />
              );
            })}
          </SidebarGroup>
        ))}
      </SidebarNav>

      <SidebarFooter>
        <SidebarUser
          name={name}
          email={email || undefined}
          avatar={avatar}
          tooltip={name}
          onSignOut={onSignOut}
          signOutLabel="退出登录"
        />
      </SidebarFooter>
    </>
  );
}

export function AppSidebar({
  variant = "desktop",
  onNavigate,
  onDismiss,
  user,
  onSignOut,
}: AppSidebarProps) {
  return (
    <Sidebar aria-label={variant === "mobile" ? "导航抽屉" : "主导航"} resizable={false}>
      <EchoSidebarBody
        variant={variant}
        user={user}
        onSignOut={onSignOut}
        {...(onNavigate ? { onNavigate } : {})}
        {...(onDismiss ? { onDismiss } : {})}
      />
    </Sidebar>
  );
}
