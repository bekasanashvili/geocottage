"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { maxPhotos } from "@/lib/validation";
import { ErrorText } from "./form";

/** Makes photos small, and removes hidden data such as the GPS position. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Not an image"))),
      "image/jpeg",
      0.82,
    ),
  );
}

async function send(kind: "photo" | "document", file: Blob) {
  const body = new FormData();
  body.set("kind", kind);
  body.set("file", file);
  const response = await fetch("/api/files", { method: "POST", body });
  if (!response.ok) throw new Error(`Upload refused: ${response.status}`);
  return ((await response.json()) as { id: string }).id;
}

const picker =
  "button cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-coral";

type Props = {
  invalid: boolean;
  busy: boolean;
  setBusy: (busy: boolean) => void;
};

export function Photos({
  initial,
  invalid,
  busy,
  setBusy,
}: Props & { initial: string[] }) {
  const t = useTranslations();
  const [ids, setIds] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function add(chosen: File[]) {
    setBusy(true);
    setFailed(false);
    // One at a time keeps memory use low on phones.
    for (const file of chosen.slice(0, maxPhotos - ids.length)) {
      try {
        const id = await send("photo", await shrink(file));
        setIds((current) => [...current, id]);
      } catch {
        setFailed(true);
      }
    }
    setBusy(false);
  }

  return (
    <div role="group" aria-labelledby="photos-label">
      <p id="photos-label" className="font-semibold">
        {t("fields.photos")}
      </p>
      <p className="mt-1 mb-3 text-sm text-ink-soft">{t("hints.photos")}</p>
      <ul className="mb-4 grid grid-cols-2 gap-4 empty:hidden sm:grid-cols-3">
        {ids.map((id, index) => (
          <li key={id}>
            <input type="hidden" name="photos" value={id} />
            {/* eslint-disable-next-line @next/next/no-img-element -- already resized */}
            <img
              src={`/api/files/${id}`}
              alt={`${t("fields.photos")} ${index + 1}`}
              className="aspect-4/3 w-full rounded-md bg-ridge object-cover"
            />
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 text-sm">
              {index === 0 ? (
                <span className="font-semibold">{t("upload.cover")}</span>
              ) : (
                <button
                  type="button"
                  className="min-h-9 underline underline-offset-3"
                  onClick={() =>
                    setIds([id, ...ids.filter((other) => other !== id)])
                  }
                >
                  {t("upload.makeCover")}
                </button>
              )}
              <button
                type="button"
                className="min-h-9 underline underline-offset-3"
                onClick={() => setIds(ids.filter((other) => other !== id))}
              >
                {t("upload.remove")}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {ids.length < maxPhotos && (
        <label className={picker}>
          {t(busy ? "upload.uploading" : "upload.addPhotos")}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            aria-invalid={invalid && !ids.length}
            className="sr-only"
            onChange={(event) => {
              add([...(event.target.files ?? [])]);
              event.target.value = "";
            }}
          />
        </label>
      )}
      {failed ? (
        <ErrorText name="upload" />
      ) : (
        invalid && !ids.length && <ErrorText name="photos" />
      )}
    </div>
  );
}

export function OwnershipDocument({
  initial,
  invalid,
  busy,
  setBusy,
}: Props & { initial?: string }) {
  const t = useTranslations();
  const [id, setId] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function add(file?: File) {
    if (!file) return;
    setBusy(true);
    setFailed(false);
    await send("document", file).then(setId, () => setFailed(true));
    setBusy(false);
  }

  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">{t("hints.document")}</p>
      <div className="flex flex-wrap items-center gap-5">
        <label className={picker}>
          {t(
            busy
              ? "upload.uploading"
              : id
                ? "upload.replaceDocument"
                : "upload.chooseDocument",
          )}
          <input
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            disabled={busy}
            aria-invalid={invalid && !id}
            className="sr-only"
            onChange={(event) => {
              add(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        {id && (
          <>
            <input type="hidden" name="documentId" value={id} />
            <a
              href={`/api/files/${id}`}
              target="_blank"
              className="underline underline-offset-3"
            >
              {t("upload.openDocument")}
            </a>
          </>
        )}
      </div>
      {failed ? (
        <ErrorText name="upload" />
      ) : (
        invalid && !id && <ErrorText name="documentId" />
      )}
    </div>
  );
}
