// Shared behavior across every page: mobile nav toggle, active link
// highlighting, footer year, and the newsletter form in the footer.

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const isOpen = links.style.display === "flex";
      links.style.display = isOpen ? "none" : "flex";
      links.style.flexDirection = "column";
      links.style.position = "absolute";
      links.style.top = "76px";
      links.style.left = "0";
      links.style.right = "0";
      links.style.background = "var(--ink)";
      links.style.padding = "20px 28px";
      links.style.gap = "18px";
    });
  }

  const currentPage = document.body.dataset.page;
  if (currentPage) {
    document.querySelectorAll(`.nav-links a[data-page="${currentPage}"]`).forEach((a) => {
      a.classList.add("active");
    });
  }

  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
  // Note: the newsletter form itself is injected + wired up by js/footer.js,
  // since the footer (and its form) doesn't exist in the DOM until that runs.
});

// Small escape helper used when injecting API data into innerHTML.
function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
