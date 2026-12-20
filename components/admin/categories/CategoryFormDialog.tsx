"use client"

import { useId, useState } from "react"

import { getErrorMessage } from "@/lib/admin-api"
import {
  createCategory,
  updateCategory,
} from "@/services/admin/admin.service"
import type { AdminCategory, CategoryInput } from "@/types/admin"

import { AdminButton } from "../ui/Button"
import {
  CheckboxField,
  FormError,
  FormField,
  Input,
  Textarea,
} from "../ui/Field"
import { Modal } from "../ui/Modal"
import { Thumbnail } from "../ui/Thumbnail"

export interface CategoryFormDialogProps {
  /** Existing category to edit, or `null` to create a new one. */
  category: AdminCategory | null
  onOpenChange: (open: boolean) => void
  onSaved: (category: AdminCategory, mode: "created" | "updated") => void
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

function isValidOptionalImage(value: string): boolean {
  return (
    value.length === 0 ||
    (value.length <= 2048 &&
      (value.startsWith("/") || /^https?:\/\//i.test(value)))
  )
}

/**
 * Create/edit dialog for a package category. The parent mounts this only while
 * open, keyed by `category?.id ?? "new"`, so fields always start from the
 * record being edited. Slug is optional: leaving it blank lets the API derive
 * it from the name.
 */
export function CategoryFormDialog({
  category,
  onOpenChange,
  onSaved,
}: CategoryFormDialogProps) {
  const formId = useId()
  const fieldId = (key: string) => `${formId}-${key}`

  const [name, setName] = useState(category?.name ?? "")
  const [slug, setSlug] = useState(category?.slug ?? "")
  const [description, setDescription] = useState(category?.description ?? "")
  const [image, setImage] = useState(category?.image ?? "")
  const [icon, setIcon] = useState(category?.icon ?? "")
  const [isActive, setIsActive] = useState(category?.isActive ?? true)

  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const isEdit = category !== null

  function clearFieldError(key: string) {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const nextErrors: Record<string, string | undefined> = {}

    const trimmedName = name.trim()
    if (trimmedName.length < 2) {
      nextErrors.name = "Category name must be at least 2 characters."
    } else if (trimmedName.length > 80) {
      nextErrors.name = "Category name must be 80 characters or fewer."
    }

    const trimmedSlug = slug.trim()
    if (trimmedSlug) {
      if (trimmedSlug.length > 80) {
        nextErrors.slug = "Slug must be 80 characters or fewer."
      } else if (!SLUG_PATTERN.test(trimmedSlug)) {
        nextErrors.slug =
          "Use lowercase letters, numbers and single hyphens only (e.g. corporate-events)."
      }
    }

    const trimmedDescription = description.trim()
    if (trimmedDescription.length < 5) {
      nextErrors.description = "Description must be at least 5 characters."
    } else if (trimmedDescription.length > 500) {
      nextErrors.description = "Description must be 500 characters or fewer."
    }

    const trimmedImage = image.trim()
    if (!isValidOptionalImage(trimmedImage)) {
      nextErrors.image =
        "Enter a valid image URL (https://…), a path starting with /, or leave this blank. Images can be at most 2048 characters."
    }

    const trimmedIcon = icon.trim()
    if (trimmedIcon.length > 40) {
      nextErrors.icon = "Icon label must be 40 characters or fewer."
    }

    const firstErrorKey = Object.keys(nextErrors).find(
      (key) => nextErrors[key]
    )
    if (firstErrorKey) {
      setErrors(nextErrors)
      setServerError(null)
      const target = document.getElementById(fieldId(firstErrorKey))
      target?.focus()
      target?.scrollIntoView({ block: "center", behavior: "smooth" })
      return
    }

    const payload: CategoryInput = {
      name: trimmedName,
      description: trimmedDescription,
      image: trimmedImage,
      icon: trimmedIcon,
      isActive,
    }
    if (trimmedSlug) payload.slug = trimmedSlug

    setErrors({})
    setServerError(null)
    setPending(true)
    try {
      const saved = category
        ? await updateCategory(category.id, payload)
        : await createCategory(payload)
      onSaved(saved, category ? "updated" : "created")
    } catch (caught) {
      setServerError(getErrorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  return (
    <Modal
      open
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
      title={isEdit ? "Edit category" : "Add category"}
      description={
        isEdit && category
          ? `Update how “${category.name}” appears to customers and catering managers.`
          : "Create a new occasion category that catering managers can assign packages to."
      }
      size="lg"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </AdminButton>
          <AdminButton type="submit" form={formId} loading={pending}>
            {isEdit ? "Save changes" : "Create category"}
          </AdminButton>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
        className="space-y-5"
      >
        <FormError message={serverError} />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Category name"
            htmlFor={fieldId("name")}
            error={errors.name}
            required
          >
            <Input
              id={fieldId("name")}
              value={name}
              maxLength={80}
              autoComplete="off"
              placeholder="e.g. Wedding Catering"
              aria-invalid={errors.name ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setName(event.target.value)
                clearFieldError("name")
              }}
            />
          </FormField>

          <FormField
            label="Slug"
            htmlFor={fieldId("slug")}
            error={errors.slug}
            hint="Optional. Lowercase letters, numbers and hyphens. Leave blank to auto-generate from the name."
          >
            <Input
              id={fieldId("slug")}
              value={slug}
              maxLength={80}
              autoComplete="off"
              spellCheck={false}
              placeholder="auto-generated from the name"
              className="font-mono text-xs"
              aria-invalid={errors.slug ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setSlug(event.target.value)
                clearFieldError("slug")
              }}
            />
          </FormField>
        </div>

        <FormField
          label="Description"
          htmlFor={fieldId("description")}
          error={errors.description}
          hint="Between 5 and 500 characters. Shown on category cards and listings."
          required
        >
          <Textarea
            id={fieldId("description")}
            value={description}
            rows={3}
            maxLength={500}
            placeholder="Describe the occasions this category covers…"
            aria-invalid={errors.description ? true : undefined}
            disabled={pending}
            onChange={(event) => {
              setDescription(event.target.value)
              clearFieldError("description")
            }}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Cover image"
            htmlFor={fieldId("image")}
            error={errors.image}
            hint="Optional https:// image URL or a path starting with /."
          >
            <div className="flex items-start gap-3">
              <Thumbnail
                src={image.trim()}
                alt="Category cover preview"
                className="size-16 rounded-xl"
                iconClassName="size-5"
              />
              <Input
                id={fieldId("image")}
                value={image}
                maxLength={2048}
                autoComplete="off"
                spellCheck={false}
                placeholder="https://… or /images/…"
                className="flex-1"
                aria-invalid={errors.image ? true : undefined}
                disabled={pending}
                onChange={(event) => {
                  setImage(event.target.value)
                  clearFieldError("image")
                }}
              />
            </div>
          </FormField>

          <FormField
            label="Icon label"
            htmlFor={fieldId("icon")}
            error={errors.icon}
            hint="Optional short text or emoji shown as a badge on the category card (up to 40 characters)."
          >
            <Input
              id={fieldId("icon")}
              value={icon}
              maxLength={40}
              autoComplete="off"
              placeholder="e.g. cake or 💍"
              aria-invalid={errors.icon ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setIcon(event.target.value)
                clearFieldError("icon")
              }}
            />
          </FormField>
        </div>

        <CheckboxField
          id={fieldId("isActive")}
          label="Active category"
          description="Inactive categories are hidden from public filters while existing packages keep working."
          checked={isActive}
          disabled={pending}
          onChange={(event) => setIsActive(event.target.checked)}
        />
      </form>
    </Modal>
  )
}
