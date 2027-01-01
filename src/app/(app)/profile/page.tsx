import type { Metadata } from "next";
import { Boxes, FolderOpen } from "lucide-react";

import { PlanSection } from "@/components/billing/plan-section";
import { UpgradeNotification } from "@/components/billing/upgrade-notification";
import { StatCard } from "@/components/dashboard/stat-card";
import { TypeIcon } from "@/components/dashboard/type-icon";
import { ChangePasswordDialog } from "@/components/profile/change-password-dialog";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { isEmailPasswordEnabled } from "@/lib/auth";
import { getCollections } from "@/lib/db/collections";
import { getItemStats, getItemTypeCounts } from "@/lib/db/items";
import { getCurrentUser, hasPassword } from "@/lib/db/user";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Profile" };

interface ProfilePageProps {
  searchParams: Promise<{ upgraded?: string | string[] }>;
}

export default async function ProfilePage({ searchParams }: ProfilePageProps) {
  const { upgraded } = await searchParams;
  const [user, userHasPassword, collections, itemStats, typeCounts] =
    await Promise.all([
      getCurrentUser(),
      hasPassword(),
      getCollections(),
      getItemStats(),
      getItemTypeCounts(),
    ]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      {upgraded ? <UpgradeNotification isPro={user.isPro} /> : null}
      <h1 className="text-xl font-semibold">Profile</h1>

      <Card>
        <CardContent className="flex items-center gap-4">
          <UserAvatar
            name={user.name}
            email={user.email}
            image={user.image}
            className="size-16 text-lg"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="truncate font-medium">{user.name}</span>
            <span className="truncate text-sm text-muted-foreground">
              {user.email}
            </span>
            <span className="text-sm text-muted-foreground">
              Joined {formatDate(user.createdAt)}
            </span>
          </div>
        </CardContent>
      </Card>

      <PlanSection />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Usage</h2>
        <div className="grid grid-cols-2 gap-4">
          <StatCard label="Items" value={itemStats.total} icon={Boxes} />
          <StatCard
            label="Collections"
            value={collections.length}
            icon={FolderOpen}
          />
        </div>
        <Card>
          <CardContent>
            <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {typeCounts.map((type) => (
                <li key={type.id} className="flex items-center gap-2 text-sm">
                  <TypeIcon
                    name={type.icon ?? ""}
                    color={type.color ?? undefined}
                    className="size-4 shrink-0"
                  />
                  <span className="min-w-0 truncate">{type.name}</span>
                  <span className="ml-auto text-muted-foreground tabular-nums">
                    {type.count}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold">Account</h2>
        <Card>
          <CardContent className="flex flex-col gap-6">
            {userHasPassword && isEmailPasswordEnabled ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium">Password</h3>
                  <p className="text-sm text-muted-foreground">
                    Changing it signs you out on your other devices.
                  </p>
                </div>
                <ChangePasswordDialog />
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-medium">Delete account</h3>
                <p className="text-sm text-muted-foreground">
                  Permanently deletes your account and everything in it.
                  {user.isPro ? " Your Pro plan ends right away." : null}
                </p>
              </div>
              <DeleteAccountDialog email={user.email} />
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
