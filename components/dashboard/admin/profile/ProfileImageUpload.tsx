"use client"

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react"
import {
  CircleAlert,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react"

import { Avatar } from "@/components/admin/ui/Avatar"
import { AdminButton } from "@/components/admin/ui/Button"
import { cn } from "@/lib/utils"

/** Source files larger than this are rejected before any decoding happens. */
export const PROFILE_IMAGE_MAX_FILE_BYTES = 2 * 1024 * 1024
/**
 * Must stay in sync with `PROFILE_IMAGE_MAX_DATA_URL_LENGTH` in the API
 * validator — the server rejects larger payloads.
 */
export const PROFILE_IMAGE_MAX_DATA_URL_LENGTH = 420_000

const ACCEPTED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
] as const
const ACCEPT_ATTRIBUTE = "image/png,image/jpeg,image/webp"
const OUTPUT_SIZES = [512, 384, 256] as const
const OUTPUT_QUALITIES = [0.86, 0.78] as const

/** Error with a message that is safe to show directly to the administrator. */
class ProfileImageError extends Error {}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kilobytes = bytes / 1024
  if (kilobytes < 1024) return `${Math.round(kilobytes)} KB`
  return `${(kilobytes / 1024).toFixed(1)} MB`
}

function validateImageFile(file: File): string | null {
  const mime = file.type.toLowerCase()
  const hasAllowedExtension = /\.(png|jpe?g|webp)$/i.test(file.name)
  const hasAllowedType = (ACCEPTED_MIME_TYPES as readonly string[]).includes(mime)

  // Some operating systems leave `file.type` empty; fall back to the extension.
  if (!hasAllowedType && !(mime === "" && hasAllowedExtension)) {
    return "Unsupported file type. Choose a PNG, JPG or WebP image."
  }
  if (file.size === 0) {
    return "That file is empty. Choose another image."
  }
  if (file.size > PROFILE_IMAGE_MAX_FILE_BYTES) {
    return "Image is too large. Choose a file up to 2 MB."
  }
  return null
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new window.Image()

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(
        new ProfileImageError(
          "We couldn’t read that image. Choose a valid PNG, JPG or WebP file."
        )
      )
    }
    image.src = objectUrl
  })
}

/** Centre-crops the photo to a square and encodes it at the requested size. */
function encodeSquareAvatar(
  image: HTMLImageElement,
  size: number,
  mime: "image/webp" | "image/jpeg",
  quality: number
): string {
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size

  const context = canvas.getContext("2d")
  if (!context) {
    throw new ProfileImageError(
      "Your browser couldn’t prepare this image. Try another file."
    )
  }

  // JPEG has no alpha channel; fill with the brand ivory so transparent PNGs
  // do not turn black when WebP encoding is unavailable.
  if (mime === "image/jpeg") {
    context.fillStyle = "#fffefa"
    context.fillRect(0, 0, size, size)
  }

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = "high"

  const side = Math.min(image.naturalWidth, image.naturalHeight)
  const sourceX = (image.naturalWidth - side) / 2
  const sourceY = (image.naturalHeight - side) / 2
  context.drawImage(image, sourceX, sourceY, side, side, 0, 0, size, size)

  return canvas.toDataURL(mime, quality)
}

/**
 * Converts the selected file into a small, square inline avatar. Everything is
 * processed in the browser, so no image hosting service is required and the
 * photo only leaves the device when the admin saves the form.
 */
async function createAvatarDataUrl(file: File): Promise<string> {
  const image = await loadImage(file)

  if (image.naturalWidth < 1 || image.naturalHeight < 1) {
    throw new ProfileImageError(
      "We couldn’t read that image. Choose a valid PNG, JPG or WebP file."
    )
  }
  if (image.naturalWidth > 10_000 || image.naturalHeight > 10_000) {
    throw new ProfileImageError(
      "That image is too large in dimensions. Choose an image under 10000 × 10000 px."
    )
  }

  for (const size of OUTPUT_SIZES) {
    for (const quality of OUTPUT_QUALITIES) {
      const webp = encodeSquareAvatar(image, size, "image/webp", quality)
      const dataUrl = webp.startsWith("data:image/webp")
        ? webp
        : encodeSquareAvatar(image, size, "image/jpeg", quality)

      if (dataUrl.length <= PROFILE_IMAGE_MAX_DATA_URL_LENGTH) {
        return dataUrl
      }
    }
  }

  throw new ProfileImageError(
    "This photo couldn’t be optimised small enough. Try a different image."
  )
}

function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(",")
  if (comma === -1) return 0
  const base64Length = dataUrl.length - comma - 1
  return Math.round((base64Length * 3) / 4)
}

export interface ProfileImageUploadProps {
  /** Name used for the initials fallback while a preview is shown. */
  name: string
  /** Current draft image (inline data URL, hosted URL or `null`). */
  value: string | null
  disabled?: boolean
  error?: string | null
  onChange: (value: string | null) => void
  /** Lets the parent disable Save while a selected file is being processed. */
  onPendingChange?: (pending: boolean) => void
}

/**
 * Profile photo picker with local preview, drag and drop, file type/size
 * validation and automatic square resizing. The image is only persisted when
 * the surrounding form is saved.
 */
export function ProfileImageUpload({
  name,
  value,
  disabled = false,
  error,
  onChange,
  onPendingChange,
}: ProfileImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const statusId = useId()
  const [processing, setProcessing] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [selection, setSelection] = useState<{
    fileName: string
    bytes: number
  } | null>(null)

  const busy = disabled || processing
  const shownError = localError ?? error ?? null

  async function handleFile(file: File) {
    if (busy) return

    const validationError = validateImageFile(file)
    if (validationError) {
      setLocalError(validationError)
      setSelection(null)
      return
    }

    setLocalError(null)
    setProcessing(true)
    onPendingChange?.(true)

    try {
      const dataUrl = await createAvatarDataUrl(file)
      onChange(dataUrl)
      setSelection({
        fileName: file.name,
        bytes: estimateDataUrlBytes(dataUrl),
      })
    } catch (caught) {
      setLocalError(
        caught instanceof ProfileImageError
          ? caught.message
          : "We couldn’t prepare that image. Choose a valid PNG, JPG or WebP file."
      )
    } finally {
      setProcessing(false)
      onPendingChange?.(false)
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Reset so choosing the same file again still triggers `change`.
    event.target.value = ""
    if (file) void handleFile(file)
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (busy) return
    event.preventDefault()
    setDragging(true)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setDragging(false)
    if (busy) return
    const file = event.dataTransfer.files?.[0]
    if (file) void handleFile(file)
  }

  function handleRemove() {
    if (busy) return
    onChange(null)
    setSelection(null)
    setLocalError(null)
  }

  return (
    <div className="space-y-2">
      <div
        onDragOver={handleDragOver}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col gap-4 rounded-2xl border border-dashed p-4 transition-colors sm:flex-row sm:items-center",
          dragging
            ? "border-admin-forest bg-admin-forest-soft/70"
            : "border-admin-line bg-admin-cream/35",
          busy && "opacity-75"
        )}
      >
        <div className="relative shrink-0 self-start sm:self-center">
          <Avatar
            name={name.trim() || "Administrator"}
            image={value}
            size="xl"
            className="size-24 text-2xl shadow-[0_16px_30px_-20px_rgba(6,78,59,0.85)] ring-4 ring-admin-ivory"
          />
          {processing ? (
            <span className="absolute inset-0 inline-flex items-center justify-center rounded-full bg-admin-ink/45 text-admin-ivory">
              <Loader2 aria-hidden="true" className="size-5 animate-spin" />
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-admin-ink">
            {value ? "Profile photo" : "Add a profile photo"}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-admin-muted">
            PNG, JPG or WebP up to 2 MB. Square images look best — your photo is
            centre-cropped and optimised automatically.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <AdminButton
              variant="secondary"
              size="sm"
              loading={processing}
              disabled={busy}
              aria-describedby={statusId}
              onClick={() => inputRef.current?.click()}
            >
              {processing ? null : value ? (
                <RefreshCw aria-hidden="true" className="size-3.5" />
              ) : (
                <ImagePlus aria-hidden="true" className="size-3.5" />
              )}
              {processing
                ? "Preparing photo…"
                : value
                  ? "Replace photo"
                  : "Upload photo"}
            </AdminButton>

            {value ? (
              <AdminButton
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={handleRemove}
              >
                <Trash2 aria-hidden="true" className="size-3.5" />
                Remove
              </AdminButton>
            ) : null}
          </div>

          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-admin-muted">
            <UploadCloud aria-hidden="true" className="size-3.5 shrink-0" />
            You can also drag and drop an image onto this area.
          </p>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT_ATTRIBUTE}
            className="hidden"
            tabIndex={-1}
            disabled={busy}
            onChange={handleInputChange}
          />
        </div>
      </div>

      <div id={statusId} aria-live="polite">
        {shownError ? (
          <p
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-admin-danger"
          >
            <CircleAlert
              aria-hidden="true"
              className="mt-px size-3.5 shrink-0"
            />
            <span>{shownError}</span>
          </p>
        ) : selection ? (
          <p className="text-xs leading-relaxed text-admin-muted">
            <span className="font-medium text-admin-ink">
              {selection.fileName}
            </span>{" "}
            is ready ({formatFileSize(selection.bytes)}). Save changes to apply
            the new photo.
          </p>
        ) : null}
      </div>
    </div>
  )
}
