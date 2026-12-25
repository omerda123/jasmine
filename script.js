(() => {
  // ===== פרטי קשר – לעדכן כאן =====
  const CONTACT_EMAIL = "info@jasmine-consulting.co.il";
  // כתובת פרופיל הלינקדאין, לדוגמה: "https://www.linkedin.com/in/jasmine-daniel"
  // כל עוד ריק – הקישורים ללינקדאין מוסתרים באתר.
  const LINKEDIN_URL = "https://www.linkedin.com/in/jasmine-daniel-3280903a4/";

  document.querySelectorAll("[data-linkedin]").forEach((el) => {
    if (LINKEDIN_URL) el.href = LINKEDIN_URL;
    else el.remove();
  });

  // Footer year
  document.getElementById("year").textContent = new Date().getFullYear();

  // Header shadow on scroll
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("main-nav");
  const setNav = (open) => {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "סגירת תפריט" : "פתיחת תפריט");
  };
  toggle.addEventListener("click", () => setNav(!nav.classList.contains("open")));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));

  // Reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("visible"));
  }

  // Contact form -> sent straight to the inbox through FormSubmit (static site, no backend).
  // The first submission triggers a confirmation email that must be approved once.
  // If sending fails, fall back to a pre-filled message in the visitor's mail client.
  const form = document.getElementById("contact-form");
  const note = document.getElementById("form-note");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const ok = input.value.trim() !== "";
      input.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });
    if (!valid) {
      note.style.color = "#c0392b";
      note.textContent = "נא למלא שם וטלפון.";
      return;
    }
    const d = Object.fromEntries(new FormData(form));
    const subject = `פנייה מהאתר – ${d.name}${d.company ? " (" + d.company + ")" : ""}`;
    const body = [
      `שם: ${d.name}`,
      `ארגון: ${d.company || "-"}`,
      `טלפון: ${d.phone}`,
      "",
      d.message || "",
    ].join("\n");
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    note.style.color = "";
    note.textContent = "הפנייה נשלחת…";
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: subject,
          _template: "table",
          "שם": d.name,
          "ארגון": d.company || "-",
          "טלפון": d.phone,
          "הודעה": d.message || "-",
        }),
      });
      const result = await res.json();
      if (!res.ok || String(result.success) !== "true") throw new Error(result.message);
      form.reset();
      note.textContent = "תודה! הפנייה נשלחה ואחזור אליכם בהקדם.";
    } catch {
      note.style.color = "#c0392b";
      note.textContent = "השליחה לא הצליחה. נפתחה הודעת מייל מוכנה לשליחה, ואפשר גם להתקשר או לכתוב בוואטסאפ.";
      window.location.href =
        `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } finally {
      button.disabled = false;
    }
  });
})();
