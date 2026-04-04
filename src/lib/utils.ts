export function downloadFile(body: Blob, fileName: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(body);
  link.download = fileName || "file";
  link.click();
  link.remove();
}
