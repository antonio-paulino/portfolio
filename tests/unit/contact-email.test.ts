import { describe, expect, it } from "vitest";
import { buildContactEmail, escapeHtml } from "@/lib/contact-email";

const context = { sentAt: new Date("2026-12-16T15:30:00Z"), timeZone: "Europe/Lisbon", page: "/pt/sobre" };

describe("buildContactEmail", () => {
  it("escapes everything the visitor typed in the HTML", () => {
    const { html } = buildContactEmail(
      { name: '<img src=x onerror="x">', email: "a@b.pt", message: "<script>alert(1)</script> & 'quotes'" },
      context,
    );
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; &#39;quotes&#39;");
  });

  it("keeps the subject on one line", () => {
    const { subject } = buildContactEmail({ name: "Ana\r\nBcc: x@y.z", email: "a@b.pt", message: "Olá, tudo bem?" }, context);
    expect(subject).toBe("Nova mensagem de Ana Bcc: x@y.z · Portfólio");
  });

  it("adds the date, page and language to both versions", () => {
    const { text, html } = buildContactEmail({ name: "Ana", email: "ana@example.pt", message: "Olá!\nSegunda linha" }, context);
    expect(text).toContain("Data:   16 de dezembro de 2026");
    expect(text).toContain("15:30");
    expect(text).toContain("Página: /pt/sobre");
    expect(text).toContain("Olá!\nSegunda linha");
    expect(html).toContain("Português");
    expect(html).toContain('href="mailto:ana%40example.pt?subject=');
  });

  it("leaves out the page when it is unknown", () => {
    const { text, html } = buildContactEmail({ name: "Ana", email: "a@b.pt", message: "Olá, tudo bem?" }, { ...context, page: undefined });
    expect(text).not.toContain("Página");
    expect(html).not.toContain("Idioma");
  });

  it("escapes the five HTML characters", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});
