"use client"

import { useId, useState, type FormEvent } from "react"
import { Plus, Trash2, UtensilsCrossed } from "lucide-react"

import { AdminButton } from "@/components/admin/ui/Button"
import {
  CheckboxField,
  FormError,
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/admin/ui/Field"
import { Modal } from "@/components/admin/ui/Modal"
import { Thumbnail } from "@/components/admin/ui/Thumbnail"
import { MENU_FOOD_CATEGORIES } from "@/constants/manager"
import { getErrorMessage } from "@/lib/manager-api"
import {
  createManagerPackage,
  updateManagerPackage,
} from "@/services/manager/manager.service"
import type { AdminCategory, AdminPackage } from "@/types/admin"
import type { ManagerPackageInput } from "@/types/manager"

export interface PackageFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When present the dialog edits this package; otherwise it creates one. */
  pkg?: AdminPackage | null
  categories: readonly AdminCategory[]
  onSaved: (pkg: AdminPackage, mode: "create" | "edit") => void
}

interface MenuItemDraft {
  key: string
  name: string
  description: string
  foodCategory: string
  image: string
}

interface FormState {
  name: string
  description: string
  categoryId: string
  image: string
  pricePerPerson: string
  minimumGuests: string
  additionalInfo: string
  isVisible: boolean
  menuItems: MenuItemDraft[]
}

type FormErrors = Record<string, string>

const MAX_MENU_ITEMS = 60
const MAX_IMAGE_LENGTH = 2048
const IMAGE_REF_PATTERN = /^(https?:\/\/[^\s]+|\/[^\s]*)$/i

function createKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function isValidImageRef(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.length <= MAX_IMAGE_LENGTH && IMAGE_REF_PATTERN.test(trimmed)
}

function emptyMenuItem(): MenuItemDraft {
  return {
    key: createKey(),
    name: "",
    description: "",
    foodCategory: MENU_FOOD_CATEGORIES[0],
    image: "",
  }
}

function buildInitialForm(pkg?: AdminPackage | null): FormState {
  if (!pkg) {
    return {
      name: "",
      description: "",
      categoryId: "",
      image: "",
      pricePerPerson: "",
      minimumGuests: "",
      additionalInfo: "",
      isVisible: true,
      menuItems: [emptyMenuItem()],
    }
  }

  return {
    name: pkg.name,
    description: pkg.description,
    categoryId: pkg.categoryId,
    image: pkg.image,
    pricePerPerson: String(pkg.pricePerPerson),
    minimumGuests: String(pkg.minimumGuests),
    additionalInfo: pkg.additionalInfo ?? "",
    isVisible: pkg.isVisible,
    menuItems:
      pkg.menuItems.length > 0
        ? pkg.menuItems.map((item) => ({
            key: item.id || createKey(),
            name: item.name,
            description: item.description ?? "",
            foodCategory: item.foodCategory,
            image: item.image ?? "",
          }))
        : [emptyMenuItem()],
  }
}

function validateForm(state: FormState): {
  errors: FormErrors
  payload?: ManagerPackageInput
} {
  const errors: FormErrors = {}

  const name = state.name.trim()
  if (!name) errors.name = "Package name is required."
  else if (name.length < 3) errors.name = "Package name must be at least 3 characters."
  else if (name.length > 120) errors.name = "Package name must be 120 characters or fewer."

  const description = state.description.trim()
  if (!description) errors.description = "Description is required."
  else if (description.length < 20)
    errors.description = "Description must be at least 20 characters."
  else if (description.length > 5000)
    errors.description = "Description must be 5000 characters or fewer."

  if (!state.categoryId) errors.categoryId = "Select a catering category."

  const image = state.image.trim()
  if (!image) errors.image = "Package image URL is required."
  else if (!isValidImageRef(image))
    errors.image =
      "Enter a valid image URL starting with https:// or a site path starting with /."

  const price = Number(state.pricePerPerson)
  if (state.pricePerPerson.trim() === "" || !Number.isFinite(price))
    errors.pricePerPerson = "Enter a price per person."
  else if (price <= 0) errors.pricePerPerson = "Price must be greater than 0."
  else if (price > 1_000_000)
    errors.pricePerPerson = "Price must be 1,000,000 or less."

  const minimumGuests = Number(state.minimumGuests)
  if (state.minimumGuests.trim() === "" || !Number.isFinite(minimumGuests))
    errors.minimumGuests = "Enter the minimum guest count."
  else if (!Number.isInteger(minimumGuests))
    errors.minimumGuests = "Minimum guests must be a whole number."
  else if (minimumGuests < 1)
    errors.minimumGuests = "Minimum guests must be at least 1."
  else if (minimumGuests > 100_000)
    errors.minimumGuests = "Minimum guests must be 100,000 or fewer."

  const additionalInfo = state.additionalInfo.trim()
  if (additionalInfo.length > 3000)
    errors.additionalInfo = "Additional information must be 3000 characters or fewer."

  if (state.menuItems.length === 0)
    errors.menuItems = "Add at least one menu item."
  else if (state.menuItems.length > MAX_MENU_ITEMS)
    errors.menuItems = `Add no more than ${MAX_MENU_ITEMS} menu items.`

  const menuItems: ManagerPackageInput["menuItems"] = []
  state.menuItems.forEach((item, index) => {
    const prefix = `item.${item.key}`
    const itemName = item.name.trim()
    if (!itemName) {
      errors[`${prefix}.name`] = "Item name is required."
    } else if (itemName.length < 2) {
      errors[`${prefix}.name`] = "Item name must be at least 2 characters."
    } else if (itemName.length > 120) {
      errors[`${prefix}.name`] = "Item name must be 120 characters or fewer."
    }

    if (item.description.trim().length > 500) {
      errors[`${prefix}.description`] =
        "Short description must be 500 characters or fewer."
    }

    const itemImage = item.image.trim()
    if (itemImage && !isValidImageRef(itemImage)) {
      errors[`${prefix}.image`] =
        "Enter a valid image URL or leave this blank."
    }

    if (!item.foodCategory) {
      errors[`${prefix}.foodCategory`] = "Select a food category."
    }

    if (index >= MAX_MENU_ITEMS) return

    menuItems.push({
      name: itemName,
      description: item.description.trim(),
      foodCategory: item.foodCategory,
      ...(itemImage ? { image: itemImage } : {}),
    })
  })

  if (Object.keys(errors).length > 0) {
    return { errors }
  }

  return {
    errors,
    payload: {
      name,
      description,
      categoryId: state.categoryId,
      image,
      pricePerPerson: price,
      minimumGuests,
      menuItems,
      additionalInfo,
      isVisible: state.isVisible,
    },
  }
}

/**
 * Create / edit dialog for a catering manager's own package. Mirrors the
 * backend validation rules (name, description length, URL images, price,
 * minimum guests and at least one embedded menu item) and shows previews for
 * the package image and each optional menu-item image.
 */
export function PackageFormDialog(props: PackageFormDialogProps) {
  // Mount the form only while the dialog is open so every open starts from a
  // fresh draft (no reset effect needed); unmounting also discards drafts.
  if (!props.open) return null
  return (
    <PackageFormDialogContent
      key={props.pkg?.id ?? "new-package"}
      {...props}
    />
  )
}

function PackageFormDialogContent({
  open,
  onOpenChange,
  pkg,
  categories,
  onSaved,
}: PackageFormDialogProps) {
  const rawId = useId()
  const formId = `package-form-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`
  const idPrefix = `pkg-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`
  const editing = Boolean(pkg)

  const [form, setForm] = useState<FormState>(() => buildInitialForm(pkg))
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)


  const clearError = (key: string) => {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    clearError(String(key))
  }

  const updateItem = (
    key: string,
    patch: Partial<Omit<MenuItemDraft, "key">>
  ) => {
    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.map((item) =>
        item.key === key ? { ...item, ...patch } : item
      ),
    }))
    const errorKeys = Object.keys(patch).map((field) => `item.${key}.${field}`)
    setErrors((previous) => {
      if (!errorKeys.some((errorKey) => previous[errorKey])) return previous
      const next = { ...previous }
      errorKeys.forEach((errorKey) => delete next[errorKey])
      return next
    })
  }

  const addMenuItem = () => {
    if (form.menuItems.length >= MAX_MENU_ITEMS) return
    setForm((previous) => ({
      ...previous,
      menuItems: [...previous.menuItems, emptyMenuItem()],
    }))
    clearError("menuItems")
  }

  const removeMenuItem = (key: string) => {
    setForm((previous) => {
      if (previous.menuItems.length <= 1) return previous
      return {
        ...previous,
        menuItems: previous.menuItems.filter((item) => item.key !== key),
      }
    })
    setErrors((previous) => {
      const next: FormErrors = {}
      for (const [errorKey, message] of Object.entries(previous)) {
        if (errorKey.startsWith(`item.${key}.`)) continue
        next[errorKey] = message
      }
      return next
    })
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    setSubmitError(null)

    const result = validateForm(form)
    setErrors(result.errors)
    if (!result.payload) return

    setSaving(true)
    try {
      const saved = pkg
        ? await updateManagerPackage(pkg.id, result.payload)
        : await createManagerPackage(result.payload)
      onSaved(saved, pkg ? "edit" : "create")
      onOpenChange(false)
    } catch (error) {
      setSubmitError(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const packageImageValid = isValidImageRef(form.image)

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        if (!saving) onOpenChange(next)
      }}
      title={editing ? "Edit Package" : "Add New Package"}
      description={
        editing
          ? "Update package details, pricing, availability and included menu items."
          : "Create a catering package with fixed per-person pricing and the dishes included in it."
      }
      size="xl"
      footer={
        <>
          <AdminButton
            variant="secondary"
            disabled={saving}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </AdminButton>
          <AdminButton
            type="submit"
            form={formId}
            variant="primary"
            loading={saving}
          >
            {editing ? "Save Changes" : "Create Package"}
          </AdminButton>
        </>
      }
    >
      <form id={formId} onSubmit={handleSubmit} noValidate className="space-y-5">
        {submitError ? <FormError message={submitError} /> : null}

        {/* Package details */}
        <fieldset className="space-y-4" disabled={saving}>
          <legend className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Package Details
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Package Name"
              htmlFor={`${idPrefix}-name`}
              required
              error={errors.name}
            >
              <Input
                id={`${idPrefix}-name`}
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                placeholder="e.g. Royal Wedding Feast"
                maxLength={120}
                aria-invalid={Boolean(errors.name)}
                autoComplete="off"
              />
            </FormField>

            <FormField
              label="Catering Category"
              htmlFor={`${idPrefix}-category`}
              required
              error={errors.categoryId}
              hint={
                categories.length === 0
                  ? "No active categories are available right now."
                  : undefined
              }
            >
              <Select
                id={`${idPrefix}-category`}
                value={form.categoryId}
                onChange={(event) =>
                  updateField("categoryId", event.target.value)
                }
                placeholder="Select a category"
                aria-invalid={Boolean(errors.categoryId)}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
                {pkg &&
                form.categoryId &&
                !categories.some((category) => category.id === form.categoryId) ? (
                  <option value={form.categoryId}>{pkg.category}</option>
                ) : null}
              </Select>
            </FormField>
          </div>

          <FormField
            label="Description"
            htmlFor={`${idPrefix}-description`}
            required
            error={errors.description}
            hint="Minimum 20 characters. Describe the cuisine, experience and service."
          >
            <Textarea
              id={`${idPrefix}-description`}
              value={form.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              placeholder="Describe what makes this package special…"
              rows={4}
              maxLength={5000}
              aria-invalid={Boolean(errors.description)}
            />
          </FormField>

          <FormField
            label="Package Image URL"
            htmlFor={`${idPrefix}-image`}
            required
            error={errors.image}
            hint="Use a full https:// image URL or a site path such as /images/package.jpg."
          >
            <div className="flex items-start gap-3">
              <Thumbnail
                src={packageImageValid ? form.image.trim() : null}
                alt="Package image preview"
                className="size-20 rounded-2xl"
                iconClassName="size-5"
              />
              <Input
                id={`${idPrefix}-image`}
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                placeholder="https://example.com/package.jpg"
                maxLength={MAX_IMAGE_LENGTH}
                aria-invalid={Boolean(errors.image)}
                autoComplete="off"
              />
            </div>
          </FormField>
        </fieldset>

        {/* Pricing & capacity */}
        <fieldset className="space-y-4" disabled={saving}>
          <legend className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Pricing &amp; Capacity
          </legend>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Price Per Person (BDT)"
              htmlFor={`${idPrefix}-price`}
              required
              error={errors.pricePerPerson}
              hint="Fixed rate per guest. Booking totals are calculated from this price."
            >
              <Input
                id={`${idPrefix}-price`}
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                value={form.pricePerPerson}
                onChange={(event) =>
                  updateField("pricePerPerson", event.target.value)
                }
                placeholder="e.g. 850"
                aria-invalid={Boolean(errors.pricePerPerson)}
              />
            </FormField>

            <FormField
              label="Minimum Guest Count"
              htmlFor={`${idPrefix}-min-guests`}
              required
              error={errors.minimumGuests}
              hint="Customers cannot book this package below this guest count."
            >
              <Input
                id={`${idPrefix}-min-guests`}
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={form.minimumGuests}
                onChange={(event) =>
                  updateField("minimumGuests", event.target.value)
                }
                placeholder="e.g. 50"
                aria-invalid={Boolean(errors.minimumGuests)}
              />
            </FormField>
          </div>
        </fieldset>

        {/* Embedded menu items */}
        <fieldset className="space-y-3" disabled={saving}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <legend className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
              <UtensilsCrossed aria-hidden="true" className="size-3.5" />
              Included Menu Items
            </legend>
            <span className="rounded-full bg-admin-cream px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted">
              {form.menuItems.length}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-admin-muted">
            Add at least one dish. Menu items are embedded in this package and
            shown to customers when they view or book it.
          </p>

          {errors.menuItems ? (
            <p role="alert" className="text-xs font-medium text-admin-danger">
              {errors.menuItems}
            </p>
          ) : null}

          <div className="space-y-3">
            {form.menuItems.map((item, index) => {
              const prefix = `item.${item.key}`
              const itemImageValid = isValidImageRef(item.image)
              const categoryOptions = (
                MENU_FOOD_CATEGORIES as readonly string[]
              ).includes(item.foodCategory)
                ? MENU_FOOD_CATEGORIES
                : [item.foodCategory, ...MENU_FOOD_CATEGORIES]
              return (
                <div
                  key={item.key}
                  className="rounded-2xl border border-admin-line bg-admin-cream/25 p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-admin-ink">
                      Menu Item {index + 1}
                    </p>
                    <AdminButton
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove menu item ${index + 1}`}
                      title={
                        form.menuItems.length <= 1
                          ? "At least one menu item is required"
                          : "Remove menu item"
                      }
                      disabled={form.menuItems.length <= 1}
                      onClick={() => removeMenuItem(item.key)}
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </AdminButton>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormField
                      label="Item Name"
                      htmlFor={`${idPrefix}-${item.key}-name`}
                      required
                      error={errors[`${prefix}.name`]}
                    >
                      <Input
                        id={`${idPrefix}-${item.key}-name`}
                        value={item.name}
                        onChange={(event) =>
                          updateItem(item.key, { name: event.target.value })
                        }
                        placeholder="e.g. Kacchi Biryani"
                        maxLength={120}
                        aria-invalid={Boolean(errors[`${prefix}.name`])}
                      />
                    </FormField>

                    <FormField
                      label="Food Category"
                      htmlFor={`${idPrefix}-${item.key}-food`}
                      required
                      error={errors[`${prefix}.foodCategory`]}
                    >
                      <Select
                        id={`${idPrefix}-${item.key}-food`}
                        value={item.foodCategory}
                        onChange={(event) =>
                          updateItem(item.key, {
                            foodCategory: event.target.value,
                          })
                        }
                        aria-invalid={Boolean(
                          errors[`${prefix}.foodCategory`]
                        )}
                      >
                        {categoryOptions.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </Select>
                    </FormField>

                    <FormField
                      label="Item Image URL (optional)"
                      htmlFor={`${idPrefix}-${item.key}-image`}
                      error={errors[`${prefix}.image`]}
                      className="sm:col-span-2"
                    >
                      <div className="flex items-start gap-3">
                        <Thumbnail
                          src={
                            itemImageValid ? item.image.trim() : null
                          }
                          alt={`${item.name || "Menu item"} image preview`}
                          className="size-10 rounded-xl"
                        />
                        <Input
                          id={`${idPrefix}-${item.key}-image`}
                          value={item.image}
                          onChange={(event) =>
                            updateItem(item.key, {
                              image: event.target.value,
                            })
                          }
                          placeholder="https://example.com/dish.jpg"
                          maxLength={MAX_IMAGE_LENGTH}
                          aria-invalid={Boolean(errors[`${prefix}.image`])}
                          autoComplete="off"
                        />
                      </div>
                    </FormField>

                    <FormField
                      label="Short Description"
                      htmlFor={`${idPrefix}-${item.key}-description`}
                      error={errors[`${prefix}.description`]}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        id={`${idPrefix}-${item.key}-description`}
                        value={item.description}
                        onChange={(event) =>
                          updateItem(item.key, {
                            description: event.target.value,
                          })
                        }
                        placeholder="A short, appetising description (optional)."
                        rows={2}
                        maxLength={500}
                        className="min-h-16"
                        aria-invalid={Boolean(
                          errors[`${prefix}.description`]
                        )}
                      />
                    </FormField>
                  </div>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={addMenuItem}
            disabled={saving || form.menuItems.length >= MAX_MENU_ITEMS}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-admin-forest/30 bg-admin-forest-soft/30 px-4 py-3 text-xs font-semibold text-admin-forest transition-colors hover:border-admin-forest/50 hover:bg-admin-forest-soft/60 focus-visible:ring-2 focus-visible:ring-admin-forest/25 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add Menu Item
          </button>
        </fieldset>

        {/* Additional info & availability */}
        <fieldset className="space-y-4" disabled={saving}>
          <legend className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
            Additional Information &amp; Availability
          </legend>

          <FormField
            label="Additional Information"
            htmlFor={`${idPrefix}-additional`}
            error={errors.additionalInfo}
            hint="Optional. Anything else customers should know (setup, staffing, dietary notes)."
          >
            <Textarea
              id={`${idPrefix}-additional`}
              value={form.additionalInfo}
              onChange={(event) =>
                updateField("additionalInfo", event.target.value)
              }
              placeholder="Optional details about the service…"
              rows={3}
              maxLength={3000}
              aria-invalid={Boolean(errors.additionalInfo)}
            />
          </FormField>

          <CheckboxField
            id={`${idPrefix}-visible`}
            label="Available on the website"
            description="Customers can discover and book this package while checked. Uncheck to hide it from the public site without deleting it."
            checked={form.isVisible}
            onChange={(event) => updateField("isVisible", event.target.checked)}
          />
        </fieldset>
      </form>
    </Modal>
  )
}
