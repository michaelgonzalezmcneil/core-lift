const copy = document.querySelector("#copy-url");
const url = document.querySelector("#app-url");
const status = document.querySelector("#copy-status");

if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url.value);
      status.textContent = "URL copied.";
    } catch {
      url.focus();
      url.select();
      status.textContent = "Copy the selected URL.";
    }
    status.hidden = false;
  });
}
