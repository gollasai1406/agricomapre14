import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Cloud, HardDrive, LogOut, Phone, Store, UserRound } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { Button } from "@/components/ui/button";
import { RoleToggle } from "@/components/app/RoleToggle";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account – AgriCompare" },
      { name: "description", content: "View your AgriCompare sign-in details, saved-data status and sign out of your account." },
      { property: "og:title", content: "My Account – AgriCompare" },
      { property: "og:description", content: "Manage your AgriCompare account and saved details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

function AccountPage() {
  const { t, tb, user, profile, authReady, hydrated, cloudSynced, role, signOut } = useApp();
  const [busy, setBusy] = useState(false);

  if (!authReady || !hydrated) {
    return <div className="mx-auto max-w-xl px-4 py-16 text-center text-muted-foreground">{t("loading")}</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-card">
          <UserRound className="mx-auto size-12 text-primary" />
          <h1 className="mt-4 font-display text-3xl font-extrabold text-primary">{t("myAccount")}</h1>
          <p className="mt-2 text-muted-foreground">{t("signInToSave")}</p>
          <Button asChild size="touch" className="mt-6 w-full"><Link to="/auth">{t("signIn")}</Link></Button>
        </div>
      </div>
    );
  }

  async function handleSignOut() {
    setBusy(true);
    await signOut();
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:py-12">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-card md:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><UserRound className="size-7" /></span>
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-extrabold text-primary">{profile?.display_name || user.name || t("myAccount")}</h1>
            <p className="mt-1 break-words text-muted-foreground">{user.phone ? `+91 ${user.phone}` : user.email}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-primary-soft p-4">
          <div className="flex items-center gap-2 font-bold text-primary">
            {user.isDemo ? <HardDrive className="size-5" /> : <Cloud className="size-5" />}
            {user.isDemo ? tb({ en: "Demo mobile account", te: "డెమో మొబైల్ ఖాతా" }) : cloudSynced ? t("savedToAccount") : t("loading")}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {user.isDemo
              ? tb({ en: "Demo mode saves this account, cart and orders in this browser only. No SMS was sent.", te: "డెమో మోడ్ ఈ ఖాతా, కార్ట్, ఆర్డర్లను ఈ బ్రౌజర్‌లో మాత్రమే సేవ్ చేస్తుంది. SMS పంపలేదు." })
              : t("authSub")}
          </p>
        </div>

        {user.phone && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-border p-4">
            <Phone className="size-5 text-primary" />
            <div><p className="text-sm text-muted-foreground">{t("mobile")}</p><p className="font-semibold">+91 {user.phone}</p></div>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-border p-4">
          <p className="mb-3 text-sm font-semibold text-muted-foreground">{t("youAreMode")}</p>
          <RoleToggle variant="card" />
          {role === "seller" && (
            <Button asChild size="touch" variant="soft" className="mt-3 w-full">
              <Link to="/seller"><Store /> {t("navMyShop")}</Link>
            </Button>
          )}
        </div>

        <Button type="button" variant="outline" size="touch" className="mt-6 w-full" onClick={handleSignOut} disabled={busy}>
          <LogOut /> {busy ? t("loading") : t("signOut")}
        </Button>
      </div>
    </div>
  );
}
