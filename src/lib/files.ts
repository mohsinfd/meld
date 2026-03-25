import { ContextItemType } from "@/lib/types/enums";

const TEXT_EXTENSIONS = new Set([
  "txt", "md", "csv", "json", "xml", "yaml", "yml", "html", "css", "js",
  "ts", "tsx", "jsx", "py", "rb", "go", "rs", "java", "kt", "swift",
  "sql", "sh", "bash", "env", "toml", "ini", "cfg", "log",
]);

const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp"]);

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() || "";
}

export function isTextFile(file: File): boolean {
  if (file.type.startsWith("text/")) return true;
  if (file.type === "application/json") return true;
  return TEXT_EXTENSIONS.has(getFileExtension(file.name));
}

export function isImageFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  return IMAGE_EXTENSIONS.has(getFileExtension(file.name));
}

export function getContextItemType(file: File): ContextItemType {
  if (isImageFile(file)) return ContextItemType.IMAGE;
  if (isTextFile(file)) return ContextItemType.TEXT;
  return ContextItemType.FILE;
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getLabelFromFilename(filename: string): string {
  // "my-feature-spec.md" → "my feature spec"
  const name = filename.replace(/\.[^.]+$/, "");
  return name.replace(/[-_]/g, " ");
}

export async function processFile(file: File): Promise<{
  content: string;
  fileUrl: string;
  type: ContextItemType;
  label: string;
}> {
  const type = getContextItemType(file);
  const label = getLabelFromFilename(file.name);
  const fileUrl = await readFileAsBase64(file);

  let content: string;
  if (isTextFile(file)) {
    content = await readFileAsText(file);
  } else if (isImageFile(file)) {
    content = `[Image: ${file.name} — ${formatFileSize(file.size)}]`;
  } else {
    content = `[File: ${file.name} — ${formatFileSize(file.size)} — content extraction not yet supported]`;
  }

  return { content, fileUrl, type, label };
}
