"use client"

import { useState } from "react"
import { ShieldCheck } from "lucide-react"

import { ROLE_OPTIONS } from "@/constants/admin"
import { useAdminAction } from "@/hooks/use-admin-api"
import { getRoleLabel } from "@/lib/admin-format"
import { changeUserRole } from "@/services/admin/admin.service"
import type { AdminRole, AdminUser } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import { FormField, FormError, Select } from "../ui/Field"
import { Modal } from "../ui/Modal"
import { useToast } from "../ui/Toast"

export interface RoleChangeDialogProps {
  user: AdminUser
  currentAdminId: string
  onOpenChange: (open: boolean) => void
  onChanged: () => void
}

function getRoleNotes(user: AdminUser, role: AdminRole): string[] {
  if (role === user.role) return ["This account already has the selected role."]

  const notes: string[] = []
  if (role === "manager") {
    notes.push(
      "Promoting to Catering Manager creates a manager profile and starts their approval status as Pending review. An administrator must approve them."
    )
  } else if (role === "admin") {
    notes.push(
      "Administrators can manage users, packages, categories, bookings, transactions and platform settings."
    )
  } else {
    notes.push(
      "Customers can browse packages, create bookings and pay through the gateway. Manager and admin tools are removed."
    )
  }

  if (user.role === "manager" && role !== "manager") {
    notes.push("Manager tools stop working for this account immediately.")
  }
  if (user.role === "admin" && role !== "admin") {
    notes.push(
      "If this is the last active administrator, CaterPro blocks the change to keep the platform manageable."
    )
  }
  return notes
}

/** Role picker for promoting or demoting a CaterPro account. */
export function RoleChangeDialog({
  user,
  currentAdminId,
  onOpenChange,
  onChanged,
}: RoleChangeDialogProps) {
  const { toast } = useToast()
  const { pending, error, run } = useAdminAction()
  const [role, setRole] = useState<AdminRole>(user.role)

  const isSelf = user.id === currentAdminId
  const unchanged = role === user.role
  const notes = getRoleNotes(user, role)

  async function handleSubmit() {
    if (pending || isSelf) return
    if (unchanged) return
    const updated = await run(() => changeUserRole(user.id, role))
    if (!updated) return
    toast({
      title: "Role updated",
      description:
        updated.role === "manager"
          ? `${updated.name} is now a ${getRoleLabel(updated.role)}. Their approval status is pending review.`
          : `${updated.name} is now a ${getRoleLabel(updated.role)}.`,
      variant: "success",
    })
    onChanged()
    onOpenChange(false)
  }

  return (
    <Modal
      open
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
      title="Change account role"
      description={
        user
          ? `Choose the access level for ${user.name} (${user.email}).`
          : undefined
      }
      size="md"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </AdminButton>
          <AdminButton
            loading={pending}
            disabled={unchanged || isSelf}
            onClick={() => void handleSubmit()}
          >
            Update role
          </AdminButton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-admin-line bg-admin-cream/30 p-4">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-admin-forest-soft text-admin-forest">
            <ShieldCheck aria-hidden="true" className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-admin-ink">{user.name}</p>
            <p className="text-xs break-all text-admin-muted">{user.email}</p>
            <p className="mt-1 text-[11px] text-admin-muted">
              Current role:{" "}
              <span className="font-semibold text-admin-ink">
                {getRoleLabel(user.role)}
              </span>
            </p>
          </div>
        </div>

        <FormField
          label="New role"
          htmlFor="role-change-select"
          hint="Role changes take effect immediately and the account is notified."
          required
        >
          <Select
            id="role-change-select"
            value={role}
            disabled={pending || isSelf}
            onChange={(event) => setRole(event.target.value as AdminRole)}
          >
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </FormField>

        <ul className="space-y-1.5 rounded-xl border border-admin-line bg-admin-cream/35 p-3.5 text-xs leading-relaxed text-admin-muted">
          {notes.map((note) => (
            <li key={note} className="flex gap-2">
              <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-admin-orange" />
              <span>{note}</span>
            </li>
          ))}
        </ul>

        {isSelf ? (
          <FormError message="You cannot change your own role. Ask another administrator." />
        ) : null}

        <FormError message={error} />
      </div>
    </Modal>
  )
}
