// Injects the shared footer markup into any page with <footer id="site-footer"></footer>.
// Paths are relative to /pages/ when the footer script detects it's not on the homepage.

(function renderFooter() {
  const el = document.getElementById("site-footer");
  if (!el) return;

  const inPages = window.location.pathname.includes("/pages/");
  const home = inPages ? "../index.html" : "index.html";
  const p = inPages ? "" : "pages/";

  el.innerHTML = `
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a href="${home}" class="logo" style="color:#fff;">Ceylon<span>Trails</span></a>
          <p style="margin-top:14px; max-width:280px; color:rgba(255,255,255,0.6); font-size:0.9rem;">
            Independent travel planning for Sri Lanka — real itineraries, local knowledge, no filler.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><a href="${p}destinations.html">Destinations</a></li>
            <li><a href="${p}tours.html">Tours</a></li>
            <li><a href="${p}about.html">About</a></li>
          </ul>
        </div>
        <div>
          <h4>Support</h4>
          <ul>
            <li><a href="${p}contact.html">Contact us</a></li>
            <li><a href="${p}contact.html">Custom itinerary</a></li>
            <li><a href="${home}#destinations">Best time to visit</a></li>
          </ul>
        </div>
        <div>
          <h4>Stay in the loop</h4>
          <form id="newsletter-form">
            <div class="form-field" style="margin-bottom:10px;">
              <input type="email" name="email" placeholder="you@example.com" required>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%; justify-content:center;">Subscribe</button>
            <div class="form-status"></div>
          </form>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year></span> CeylonTrails. Built for travelers, not itineraries.</span>
        <span>Colombo, Sri Lanka</span>
      </div>
    </div>
  `;

  document.querySelectorAll("[data-year]").forEach((n) => (n.textContent = new Date().getFullYear()));

  const form = el.querySelector("#newsletter-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailInput = form.querySelector('input[name="email"]');
      const status = form.querySelector(".form-status");
      status.textContent = "";
      status.className = "form-status";
      try {
        const result = await Api.subscribe(emailInput.value.trim());
        status.textContent = result.message || "Subscribed!";
        status.classList.add("success");
        form.reset();
      } catch (err) {
        status.textContent = err.message;
        status.classList.add("error");
      }
    });
  }
})();
