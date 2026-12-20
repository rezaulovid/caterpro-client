import type { AdminManager } from "@/types/admin"

/** Moderation actions available from the Managers directory. */
export type ManagerAction = "approve" | "reject" | "activate" | "deactivate"

/** Minimal manager shape needed to confirm or execute a moderation action. */
export type ManagerActionTarget = Pick<
  AdminManager,
  "id" | "name" | "email" | "approvalStatus" | "isActive"
>

export interface ManagerActionCopy {
  title: string
  description: string
  confirmLabel: string
  tone: "default" | "danger" | "success"
  successTitle: string
  successDescription: string
}

/** Confirmation copy for each manager moderation action. */
export function getManagerActionCopy(
  action: ManagerAction,
  manager: ManagerActionTarget
): ManagerActionCopy {
  switch (action) {
    case "approve":
      return {
        title: `Approve ${manager.name}?`,
        description: `Approve ${manager.name} so customers can trust their published packages and bookings. Approval only changes their manager approval status; account access is controlled separately. They will be notified.`,
        confirmLabel: "Approve manager",
        tone: "success",
        successTitle: "Manager approved",
        successDescription: `${manager.name} is now an approved catering manager.`,
      }
    case "reject":
      return {
        title: `Reject ${manager.name}?`,
        description: `Rejecting marks ${manager.name}'s manager approval as rejected and notifies them. Their account is not deactivated — use Deactivate separately if they should not be able to sign in.`,
        confirmLabel: "Reject manager",
        tone: "danger",
        successTitle: "Manager rejected",
        successDescription: `${manager.name}'s approval status is now rejected.`,
      }
    case "deactivate":
      return {
        title: `Deactivate ${manager.name}?`,
        description: `Deactivating ${manager.name} blocks sign-in and removes their packages from public listings. Existing bookings and payment records are kept, and you can activate the account again at any time. They will be notified.`,
        confirmLabel: "Deactivate manager",
        tone: "danger",
        successTitle: "Manager deactivated",
        successDescription: `${manager.name} can no longer sign in and their packages are hidden from customers.`,
      }
    case "activate":
      return {
        title: `Activate ${manager.name}?`,
        description: `Activating restores ${manager.name}'s access to the manager dashboard so they can manage packages and bookings again. Their approval status is not changed. They will be notified.`,
        confirmLabel: "Activate manager",
        tone: "success",
        successTitle: "Manager activated",
        successDescription: `${manager.name} can sign in and manage their catering business again.`,
      }
  }
}
