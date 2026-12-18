import { ProjectLinks } from "@nocoo/basalt/components/app-header";
import { LoginBadge, LoginProviderButton, LoginScreen } from "@nocoo/basalt/components/login-badge";
import { ThemeToggle } from "@nocoo/basalt/components/theme-toggle";
import { useSearchParams } from "react-router";
import { Logo } from "../../components/Logo";
import { SITE_NAME } from "../../lib/navigation";

const ERROR_MESSAGES: Record<string, string> = {
  invalid_request: "登录请求不完整，请重试。",
  invalid_state: "登录状态校验失败，请重试。",
  oauth_failed: "Google 登录失败，请重试。",
  access_denied: "该邮箱不在白名单内。",
};

export default function LoginPage() {
  const [params] = useSearchParams();
  const error = params.get("error");
  const message = error ? (ERROR_MESSAGES[error] ?? "登录失败，请重试。") : null;

  return (
    <LoginScreen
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
    >
      <LoginBadge
        brandName={`${SITE_NAME}.`}
        roleLabel="管理员"
        mark={<Logo size="lg" className="size-12 object-contain" />}
        title="管理台"
        subtitle="使用 Google 账号登录"
        error={message}
        status="Google 账号验证"
        statusTone="success"
      >
        <LoginProviderButton provider="google" href="/api/auth/google">
          使用 Google 登录
        </LoginProviderButton>
        <p className="text-center text-basalt-xs text-basalt-muted-foreground/70">
          仅限白名单邮箱可登录
        </p>
      </LoginBadge>
    </LoginScreen>
  );
}
