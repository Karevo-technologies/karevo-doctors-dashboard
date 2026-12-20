/** Matches MAX_DOCUMENT_BYTES in karevo-be. */
const MAX_BYTES = 4 * 1024 * 1024;
/** Photos above this size are shrunk, so they upload quickly on a phone connection. */
const SHRINK_ABOVE = 1.5 * 1024 * 1024;
const MAX_SIDE = 2400;

export const DOCUMENT_ACCEPT = "application/pdf,image/jpeg,image/png";

async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  // JPEG has no transparency: without this, see-through areas turn black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]*$/, "") + ".jpg", { type: "image/jpeg" });
}

/** The file to upload, shrunk if it's a big photo. Throws an Error with a message to show. */
export async function prepareDocument(file: File): Promise<File> {
  if (!DOCUMENT_ACCEPT.split(",").includes(file.type)) throw new Error("Choose a PDF, JPG or PNG file.");
  let ready = file;
  if (file.type !== "application/pdf" && file.size > SHRINK_ABOVE) {
    try {
      ready = await shrinkPhoto(file);
    } catch {
      throw new Error("We couldn't open that photo. Try another one.");
    }
  }
  if (ready.size > MAX_BYTES) throw new Error("That file is too big. The limit is 4 MB.");
  return ready;
}
