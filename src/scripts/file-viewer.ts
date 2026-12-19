// Opens a link marked data-viewer inside #file-viewer. The viewer always shows a picture;
// data-download can point to another file (the original PDF of a certificate).
// PDFs are not drawn in the page: download managers such as IDM grab the request.
const dialog = document.querySelector<HTMLDialogElement>("#file-viewer")!;
const body = dialog.querySelector<HTMLElement>("[data-body]")!;
const download = dialog.querySelector<HTMLAnchorElement>("[data-download]")!;
const status = (name?: "loading" | "error") =>
  dialog.querySelectorAll<HTMLElement>("[data-status]").forEach((el) => (el.hidden = el.dataset.status !== name));

// Tap or click to enlarge around that point (to read small print), again to fit
function zoom(img: HTMLImageElement, event: MouseEvent) {
  const before = img.getBoundingClientRect();
  const x = (event.clientX - before.left) / before.width;
  const y = (event.clientY - before.top) / before.height;
  const zoomed = !img.style.width;
  Object.assign(img.style, zoomed ? { width: "250%", maxWidth: "none", maxHeight: "none" } : { width: "", maxWidth: "", maxHeight: "" });
  img.classList.toggle("cursor-zoom-in", !zoomed);
  img.classList.toggle("cursor-zoom-out", zoomed);
  if (!zoomed) return;
  body.scrollLeft = x * img.offsetWidth - body.clientWidth / 2;
  body.scrollTop = y * img.offsetHeight - body.clientHeight / 2;
}

function open(link: HTMLAnchorElement) {
  const { titleEn = "", titleKm = titleEn } = link.dataset;
  dialog.querySelector("[data-title-en]")!.textContent = titleEn;
  dialog.querySelector("[data-title-km]")!.textContent = titleKm;

  const file = new URL(link.dataset.download || link.href, location.href);
  download.href = file.href;
  download.download = decodeURIComponent(file.pathname.split("/").pop() ?? "file");

  const img = new Image();
  img.alt = titleEn;
  // data-page: a document to read, so full width and scroll instead of fitting the screen
  const size = "page" in link.dataset ? "w-full max-w-3xl" : "max-h-[calc(92dvh-6rem)] w-auto max-w-full";
  img.className = `mx-auto h-auto cursor-zoom-in rounded-lg shadow ${size}`;
  img.onclick = (event) => zoom(img, event);
  // a slow picture from an earlier click has been removed from the page by now
  img.onload = () => img.isConnected && status();
  img.onerror = () => img.isConnected && status("error");
  img.src = link.href;
  body.replaceChildren(img);
  status("loading");
  dialog.showModal();
}

document.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-viewer]");
  // Ctrl/Cmd/Shift-click still opens a new tab
  if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  open(link);
});

// close button, or a click on the dark backdrop
dialog.addEventListener("click", (event) => {
  if (event.target === dialog || (event.target as Element).closest("[data-close]")) dialog.close();
});
dialog.addEventListener("close", () => body.replaceChildren());
