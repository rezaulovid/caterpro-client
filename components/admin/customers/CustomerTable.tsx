"use client"

import { Eye } from "lucide-react"

import { getRoleTone } from "@/constants/admin"
import { formatDate, getRoleLabel } from "@/lib/admin-format"
import { cn } from "@/lib/utils"
import type { AdminUser } from "@/types/admin"

import { Avatar } from "../ui/Avatar"
import { AdminButton } from "../ui/Button"
import { StatusBadge } from "../ui/StatusBadge"
import {
  tableClasses,
  tdClasses,
  thClasses,
  theadClasses,
  trClasses,
  truncateCell,
} from "../ui/Table"

export interface CustomerTableProps {
  users: readonly AdminUser[]
  currentAdminId: string
  onView: (user: AdminUser) => void
}

/** User directory rows with role, contact and account status. */
export function CustomerTable({
  users,
  currentAdminId,
  onView,
}: CustomerTableProps) {
  return (
    <table className={cn(tableClasses, "min-w-[960px]")}>
      <thead className={theadClasses}>
        <tr>
          <th className={thClasses}>User</th>
          <th className={thClasses}>Role</th>
          <th className={thClasses}>Contact</th>
          <th className={thClasses}>Status</th>
          <th className={thClasses}>Joined</th>
          <th className={cn(thClasses, "text-right")}>Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => {
          const isSelf = user.id === currentAdminId
          return (
            <tr key={user.id} className={trClasses}>
              <td className={tdClasses}>
                <div className="flex items-center gap-3">
                  <Avatar name={user.name} image={user.image} size="md" />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-admin-ink">
                      <span className="truncate">{user.name}</span>
                      {isSelf ? (
                        <span className="rounded-full bg-admin-forest-soft px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-admin-forest uppercase">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p className="truncate text-[11px] text-admin-muted">
                      {user.email}
                    </p>
                  </div>
                </div>
              </td>
              <td className={tdClasses}>
                <StatusBadge tone={getRoleTone(user.role)}>
                  {getRoleLabel(user.role)}
                </StatusBadge>
              </td>
              <td className={tdClasses}>
                <p className="text-[13px] text-admin-ink">
                  {user.phone ?? <span className="text-admin-muted">No phone</span>}
                </p>
                {user.address ? (
                  <p
                    className="mt-0.5 text-[11px] text-admin-muted"
                    title={user.address}
                  >
                    {truncateCell(user.address, 30)}
                  </p>
                ) : null}
              </td>
              <td className={tdClasses}>
                <StatusBadge tone={user.isActive ? "success" : "neutral"} dot>
                  {user.isActive ? "Active" : "Inactive"}
                </StatusBadge>
              </td>
              <td className={cn(tdClasses, "whitespace-nowrap text-admin-muted")}>
                {formatDate(user.createdAt)}
              </td>
              <td className={tdClasses}>
                <div className="flex justify-end">
                  <AdminButton
                    variant="secondary"
                    size="sm"
                    aria-label={`View ${user.name}`}
                    onClick={() => onView(user)}
                  >
                    <Eye aria-hidden="true" className="size-3.5" />
                    View
                  </AdminButton>
                </div>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
