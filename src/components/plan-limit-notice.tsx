import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { getPlanLimitMessage, type LimitedResource } from "@/lib/plan";

interface PlanLimitNoticeProps {
  resource: LimitedResource;
}

/** Shown in a dialog instead of its form when the plan has no room left. */
export function PlanLimitNotice({ resource }: PlanLimitNoticeProps) {
  return (
    <>
      <DialogDescription>
        {getPlanLimitMessage(resource)} Everything you already have keeps
        working.
      </DialogDescription>
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Close</DialogClose>
        <DialogClose
          nativeButton={false}
          render={
            <Button
              variant="brand"
              nativeButton={false}
              render={<Link href="/profile#plan" />}
            />
          }
        >
          Upgrade to Pro
        </DialogClose>
      </DialogFooter>
    </>
  );
}
