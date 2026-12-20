"use client"

import { useId, useState } from "react"
import { AlertTriangle, Plus, Trash2, UtensilsCrossed } from "lucide-react"

import { PACKAGE_STATUS_OPTIONS } from "@/constants/admin"
import { getErrorMessage } from "@/lib/admin-api"
import { getPackageStatusLabel } from "@/lib/admin-format"
import { updatePackage } from "@/services/admin/admin.service"
import type {
  AdminCategory,
  AdminPackage,
  PackageStatus,
  PackageUpdateInput,
} from "@/types/admin"

import { AdminButton } from "../ui/Button"
import {
  CheckboxField,
  FormError,
  FormField,
  Input,
  Select,
  Textarea,
} from "../ui/Field"
import { Modal } from "../ui/Modal"
import { Thumbnail } from "../ui/Thumbnail"

export interface PackageFormDialogProps {
  pkg: AdminPackage
  categories: readonly AdminCategory[]
  onOpenChange: (open: boolean) => void
  onSaved: (updated: AdminPackage) => void
}

const MAX_GALLERY_IMAGES = 10
const MAX_MENU_ITEMS = 60

interface MenuItemDraft {
  /** Stable React/error key. Existing items reuse their server id. */
  key: string
  name: string
  description: string
  foodCategory: string
  image: string
}

function createMenuItemKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function isValidImageRef(value: string): boolean {
  return (
    value.length <= 2048 &&
    (value.startsWith("/") || /^https?:\/\//i.test(value))
  )
}

/**
 * Admin package editor. The parent mounts this dialog only while a package is
 * selected, keyed by package id, so the form state always starts from the
 * record that was clicked. All fields are validated against the same rules the
 * Express API enforces before the PATCH request is sent.
 */
export function PackageFormDialog({
  pkg,
  categories,
  onOpenChange,
  onSaved,
}: PackageFormDialogProps) {
  const formId = useId()
  const fieldId = (key: string) => `${formId}-${key}`

  const [name, setName] = useState(pkg.name)
  const [categoryId, setCategoryId] = useState(pkg.categoryId)
  const [description, setDescription] = useState(pkg.description)
  const [image, setImage] = useState(pkg.image)
  const [galleryText, setGalleryText] = useState(pkg.gallery.join("\n"))
  const [price, setPrice] = useState(String(pkg.pricePerPerson))
  const [minimumGuests, setMinimumGuests] = useState(String(pkg.minimumGuests))
  const [additionalInfo, setAdditionalInfo] = useState(pkg.additionalInfo)
  const [isVisible, setIsVisible] = useState(pkg.isVisible)
  const [featured, setFeatured] = useState(pkg.featured)
  const [status, setStatus] = useState<PackageStatus>(pkg.status)
  const [menuItems, setMenuItems] = useState<MenuItemDraft[]>(() =>
    pkg.menuItems.map((item) => ({
      key: item.id,
      name: item.name,
      description: item.description,
      foodCategory: item.foodCategory,
      image: item.image ?? "",
    }))
  )

  const [errors, setErrors] = useState<Record<string, string | undefined>>({})
  const [serverError, setServerError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  function clearFieldError(key: string) {
    setErrors((previous) => {
      if (!previous[key]) return previous
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  function clearMenuItemError(key: string) {
    setErrors((previous) => {
      const fieldKey = `menuItem.${key}.`
      const hasEntry = Object.keys(previous).some(
        (entry) => entry.startsWith(fieldKey) || entry === "menuItems"
      )
      if (!hasEntry) return previous
      const next = { ...previous }
      delete next.menuItems
      delete next[`menuItem.${key}.name`]
      delete next[`menuItem.${key}.foodCategory`]
      delete next[`menuItem.${key}.description`]
      delete next[`menuItem.${key}.image`]
      return next
    })
  }

  function updateMenuItem(
    key: string,
    patch: Partial<Omit<MenuItemDraft, "key">>
  ) {
    setMenuItems((items) =>
      items.map((item) => (item.key === key ? { ...item, ...patch } : item))
    )
    clearMenuItemError(key)
  }

  function addMenuItem() {
    if (menuItems.length >= MAX_MENU_ITEMS) return
    setMenuItems((items) => [
      ...items,
      {
        key: createMenuItemKey(),
        name: "",
        description: "",
        foodCategory: "",
        image: "",
      },
    ])
    setErrors((previous) => {
      if (!previous.menuItems) return previous
      const next = { ...previous }
      delete next.menuItems
      return next
    })
  }

  function removeMenuItem(key: string) {
    if (menuItems.length <= 1) return
    setMenuItems((items) => items.filter((item) => item.key !== key))
    clearMenuItemError(key)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const nextErrors: Record<string, string | undefined> = {}

    const trimmedName = name.trim()
    if (trimmedName.length < 3) {
      nextErrors.name = "Package name must be at least 3 characters."
    } else if (trimmedName.length > 120) {
      nextErrors.name = "Package name must be 120 characters or fewer."
    }

    if (
      !categoryId ||
      !categories.some((category) => category.id === categoryId)
    ) {
      nextErrors.categoryId =
        categories.length === 0
          ? "Create a category before editing a package."
          : "Choose an available category."
    }

    const trimmedDescription = description.trim()
    if (trimmedDescription.length < 20) {
      nextErrors.description = "Description must be at least 20 characters."
    } else if (trimmedDescription.length > 5000) {
      nextErrors.description = "Description must be 5000 characters or fewer."
    }

    const trimmedImage = image.trim()
    if (!trimmedImage) {
      nextErrors.image = "A cover image is required."
    } else if (!isValidImageRef(trimmedImage)) {
      nextErrors.image =
        "Enter a valid image URL (https://…) or a path starting with /. Images can be at most 2048 characters."
    }

    const gallery = galleryText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
    if (gallery.length > MAX_GALLERY_IMAGES) {
      nextErrors.gallery = `Add up to ${MAX_GALLERY_IMAGES} gallery images.`
    } else if (gallery.some((entry) => !isValidImageRef(entry))) {
      nextErrors.gallery =
        "Every gallery line must be a valid image URL or a path starting with /. Each entry can be at most 2048 characters."
    }

    const trimmedPrice = price.trim()
    const priceValue = Number(trimmedPrice)
    if (!trimmedPrice || !Number.isFinite(priceValue) || priceValue <= 0) {
      nextErrors.pricePerPerson = "Enter a price per person greater than zero."
    } else if (priceValue > 1_000_000) {
      nextErrors.pricePerPerson =
        "Price per person can be at most ৳1,000,000."
    }

    const trimmedGuests = minimumGuests.trim()
    const guestsValue = Number(trimmedGuests)
    if (
      !/^\d+$/.test(trimmedGuests) ||
      !Number.isInteger(guestsValue) ||
      guestsValue < 1
    ) {
      nextErrors.minimumGuests = "Enter a whole number of at least 1 guest."
    } else if (guestsValue > 100_000) {
      nextErrors.minimumGuests = "Minimum guests can be at most 100,000."
    }

    if (additionalInfo.trim().length > 3000) {
      nextErrors.additionalInfo =
        "Additional information must be 3000 characters or fewer."
    }

    if (menuItems.length < 1) {
      nextErrors.menuItems = "Add at least one menu item."
    } else if (menuItems.length > MAX_MENU_ITEMS) {
      nextErrors.menuItems = `A package can list up to ${MAX_MENU_ITEMS} menu items.`
    }

    let itemFieldHasError = false
    for (const item of menuItems) {
      const itemName = item.name.trim()
      if (itemName.length < 2) {
        nextErrors[`menuItem.${item.key}.name`] =
          "Menu item name is required."
        itemFieldHasError = true
      } else if (itemName.length > 120) {
        nextErrors[`menuItem.${item.key}.name`] =
          "Menu item name must be 120 characters or fewer."
        itemFieldHasError = true
      }

      const itemFoodCategory = item.foodCategory.trim()
      if (itemFoodCategory.length < 2) {
        nextErrors[`menuItem.${item.key}.foodCategory`] =
          "Food category is required."
        itemFieldHasError = true
      } else if (itemFoodCategory.length > 60) {
        nextErrors[`menuItem.${item.key}.foodCategory`] =
          "Food category must be 60 characters or fewer."
        itemFieldHasError = true
      }

      if (item.description.trim().length > 500) {
        nextErrors[`menuItem.${item.key}.description`] =
          "Description must be 500 characters or fewer."
        itemFieldHasError = true
      }

      const itemImage = item.image.trim()
      if (itemImage && !isValidImageRef(itemImage)) {
        nextErrors[`menuItem.${item.key}.image`] =
          "Enter a valid image URL or path, or leave this blank."
        itemFieldHasError = true
      }
    }

    if (itemFieldHasError) {
      nextErrors.menuItems =
        nextErrors.menuItems ?? "Fix the highlighted menu items before saving."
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

    const payload: PackageUpdateInput = {
      name: trimmedName,
      description: trimmedDescription,
      categoryId,
      image: trimmedImage,
      gallery,
      pricePerPerson: priceValue,
      minimumGuests: guestsValue,
      menuItems: menuItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        foodCategory: item.foodCategory.trim(),
        image: item.image.trim(),
      })),
      additionalInfo: additionalInfo.trim(),
      isVisible,
      featured,
      status,
    }

    setErrors({})
    setServerError(null)
    setPending(true)
    try {
      const updated = await updatePackage(pkg.id, payload)
      onSaved(updated)
    } catch (caught) {
      setServerError(getErrorMessage(caught))
    } finally {
      setPending(false)
    }
  }

  const categoryAvailable = categories.some(
    (category) => category.id === categoryId
  )

  return (
    <Modal
      open
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next)
      }}
      title="Edit package"
      description={`Update the details customers see for “${pkg.name}”. Changes are saved straight to the moderated package record.`}
      size="xl"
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
            Save changes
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
            label="Package name"
            htmlFor={fieldId("name")}
            error={errors.name}
            required
          >
            <Input
              id={fieldId("name")}
              value={name}
              maxLength={120}
              autoComplete="off"
              placeholder="e.g. Royal Wedding Feast"
              aria-invalid={errors.name ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setName(event.target.value)
                clearFieldError("name")
              }}
            />
          </FormField>

          <FormField
            label="Category"
            htmlFor={fieldId("categoryId")}
            error={errors.categoryId}
            hint={
              categories.length === 0
                ? "No categories are available yet. Create one on the Categories page first."
                : "Customers browse packages by occasion category."
            }
            required
          >
            <Select
              id={fieldId("categoryId")}
              value={categoryId}
              placeholder="Select a category"
              aria-invalid={errors.categoryId ? true : undefined}
              disabled={pending || categories.length === 0}
              onChange={(event) => {
                setCategoryId(event.target.value)
                clearFieldError("categoryId")
              }}
            >
              {categoryId && !categoryAvailable ? (
                <option value={categoryId}>{pkg.category} (unavailable)</option>
              ) : null}
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                  {category.isActive ? "" : " (inactive)"}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="Price per person (৳)"
            htmlFor={fieldId("pricePerPerson")}
            error={errors.pricePerPerson}
            required
          >
            <Input
              id={fieldId("pricePerPerson")}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={price}
              placeholder="0.00"
              aria-invalid={errors.pricePerPerson ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setPrice(event.target.value)
                clearFieldError("pricePerPerson")
              }}
            />
          </FormField>

          <FormField
            label="Minimum guests"
            htmlFor={fieldId("minimumGuests")}
            error={errors.minimumGuests}
            hint="The smallest event this package caters for."
            required
          >
            <Input
              id={fieldId("minimumGuests")}
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={minimumGuests}
              placeholder="1"
              aria-invalid={errors.minimumGuests ? true : undefined}
              disabled={pending}
              onChange={(event) => {
                setMinimumGuests(event.target.value)
                clearFieldError("minimumGuests")
              }}
            />
          </FormField>

          <FormField
            label="Package status"
            htmlFor={fieldId("status")}
            hint="Only published packages that are visible appear in public listings."
          >
            <Select
              id={fieldId("status")}
              value={status}
              disabled={pending}
              onChange={(event) => {
                setStatus(event.target.value as PackageStatus)
              }}
            >
              {PACKAGE_STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {getPackageStatusLabel(option)}
                </option>
              ))}
            </Select>
          </FormField>
        </div>

        <FormField
          label="Cover image"
          htmlFor={fieldId("image")}
          error={errors.image}
          hint="Paste an https:// image URL or a site path starting with /. This is the photo customers see first."
          required
        >
          <div className="flex items-start gap-3">
            <Thumbnail
              src={image.trim()}
              alt="Cover image preview"
              className="size-20 rounded-xl"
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
          label="Description"
          htmlFor={fieldId("description")}
          error={errors.description}
          hint="At least 20 characters. Describe the occasion, the experience and what makes the menu special."
          required
        >
          <Textarea
            id={fieldId("description")}
            value={description}
            rows={4}
            maxLength={5000}
            placeholder="Describe the package for customers…"
            aria-invalid={errors.description ? true : undefined}
            disabled={pending}
            onChange={(event) => {
              setDescription(event.target.value)
              clearFieldError("description")
            }}
          />
        </FormField>

        <FormField
          label="Additional information"
          htmlFor={fieldId("additionalInfo")}
          error={errors.additionalInfo}
          hint="Optional notes about setup, service, equipment or booking terms. Up to 3000 characters."
        >
          <Textarea
            id={fieldId("additionalInfo")}
            value={additionalInfo}
            rows={3}
            maxLength={3000}
            placeholder="e.g. Serving staff, crockery and setup are included."
            aria-invalid={errors.additionalInfo ? true : undefined}
            disabled={pending}
            onChange={(event) => {
              setAdditionalInfo(event.target.value)
              clearFieldError("additionalInfo")
            }}
          />
        </FormField>

        <FormField
          label="Gallery"
          htmlFor={fieldId("gallery")}
          error={errors.gallery}
          hint="One image URL per line, up to 10. Each must start with https:// or /."
        >
          <Textarea
            id={fieldId("gallery")}
            value={galleryText}
            rows={3}
            spellCheck={false}
            placeholder={"https://…\n/images/…"}
            className="font-mono text-xs"
            aria-invalid={errors.gallery ? true : undefined}
            disabled={pending}
            onChange={(event) => {
              setGalleryText(event.target.value)
              clearFieldError("gallery")
            }}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <CheckboxField
            id={fieldId("isVisible")}
            label="Visible to customers"
            description="When off, the package stays in this catalogue but is removed from public listings."
            checked={isVisible}
            disabled={pending}
            onChange={(event) => setIsVisible(event.target.checked)}
          />
          <CheckboxField
            id={fieldId("featured")}
            label="Featured package"
            description="Featured packages are highlighted in CaterPro listings and promotions."
            checked={featured}
            disabled={pending}
            onChange={(event) => setFeatured(event.target.checked)}
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-admin-line bg-admin-cream/25 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UtensilsCrossed
                aria-hidden="true"
                className="size-4 text-admin-orange"
              />
              <h3 className="text-[11px] font-bold tracking-[0.14em] text-admin-muted uppercase">
                Menu items
              </h3>
              <span className="rounded-full bg-admin-ivory px-2 py-0.5 text-[11px] font-semibold tabular-nums text-admin-muted ring-1 ring-admin-line">
                {menuItems.length}
              </span>
            </div>
            <AdminButton
              variant="secondary"
              size="sm"
              disabled={menuItems.length >= MAX_MENU_ITEMS || pending}
              onClick={addMenuItem}
            >
              <Plus aria-hidden="true" className="size-3.5" />
              Add menu item
            </AdminButton>
          </div>

          {errors.menuItems ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#f3c4c2] bg-[#fff6f5] px-3.5 py-2.5 text-xs leading-relaxed text-[#b33838]"
            >
              <AlertTriangle
                aria-hidden="true"
                className="mt-0.5 size-3.5 shrink-0"
              />
              <span>{errors.menuItems}</span>
            </p>
          ) : (
            <p className="text-[11px] leading-relaxed text-admin-muted">
              Every dish on the menu. A package needs at least one menu item and
              can list up to {MAX_MENU_ITEMS}.
            </p>
          )}

          <div className="space-y-3">
            {menuItems.map((item, index) => {
              const nameKey = `menuItem.${item.key}.name`
              const foodCategoryKey = `menuItem.${item.key}.foodCategory`
              const descriptionKey = `menuItem.${item.key}.description`
              const imageKey = `menuItem.${item.key}.image`

              return (
                <div
                  key={item.key}
                  className="rounded-xl border border-admin-line bg-admin-ivory p-3.5 sm:p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-admin-ink">
                      Menu item {index + 1}
                    </p>
                    <AdminButton
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove menu item ${index + 1}`}
                      title={
                        menuItems.length <= 1
                          ? "A package needs at least one menu item"
                          : "Remove menu item"
                      }
                      disabled={menuItems.length <= 1 || pending}
                      onClick={() => removeMenuItem(item.key)}
                      className="hover:text-admin-danger"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </AdminButton>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <FormField
                      label="Item name"
                      htmlFor={fieldId(nameKey)}
                      error={errors[nameKey]}
                      required
                    >
                      <Input
                        id={fieldId(nameKey)}
                        value={item.name}
                        maxLength={120}
                        autoComplete="off"
                        placeholder="e.g. Kacchi Biryani"
                        aria-invalid={errors[nameKey] ? true : undefined}
                        disabled={pending}
                        onChange={(event) =>
                          updateMenuItem(item.key, { name: event.target.value })
                        }
                      />
                    </FormField>

                    <FormField
                      label="Food category"
                      htmlFor={fieldId(foodCategoryKey)}
                      error={errors[foodCategoryKey]}
                      required
                    >
                      <Input
                        id={fieldId(foodCategoryKey)}
                        value={item.foodCategory}
                        maxLength={60}
                        autoComplete="off"
                        placeholder="e.g. Main course, Dessert, Beverage"
                        aria-invalid={
                          errors[foodCategoryKey] ? true : undefined
                        }
                        disabled={pending}
                        onChange={(event) =>
                          updateMenuItem(item.key, {
                            foodCategory: event.target.value,
                          })
                        }
                      />
                    </FormField>

                    <FormField
                      label="Description"
                      htmlFor={fieldId(descriptionKey)}
                      error={errors[descriptionKey]}
                      className="sm:col-span-2"
                    >
                      <Textarea
                        id={fieldId(descriptionKey)}
                        value={item.description}
                        rows={2}
                        maxLength={500}
                        placeholder="Optional short description of the dish."
                        aria-invalid={errors[descriptionKey] ? true : undefined}
                        disabled={pending}
                        onChange={(event) =>
                          updateMenuItem(item.key, {
                            description: event.target.value,
                          })
                        }
                      />
                    </FormField>

                    <FormField
                      label="Image URL"
                      htmlFor={fieldId(imageKey)}
                      error={errors[imageKey]}
                      hint="Optional. An https:// URL or a path starting with /, up to 2048 characters."
                      className="sm:col-span-2"
                    >
                      <Input
                        id={fieldId(imageKey)}
                        value={item.image}
                        maxLength={2048}
                        autoComplete="off"
                        spellCheck={false}
                        placeholder="https://… or /images/…"
                        aria-invalid={errors[imageKey] ? true : undefined}
                        disabled={pending}
                        onChange={(event) =>
                          updateMenuItem(item.key, { image: event.target.value })
                        }
                      />
                    </FormField>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </form>
    </Modal>
  )
}
