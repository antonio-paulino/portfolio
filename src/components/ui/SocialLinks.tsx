import GitHub from "@mui/icons-material/GitHub";
import LinkedIn from "@mui/icons-material/LinkedIn";
import MailOutlined from "@mui/icons-material/MailOutlined";
import { getI18n } from "@/i18n/server";
import { cn } from "@/lib/utils";

/** Discreet icon-only links (GitHub, LinkedIn, Email), from `content/profile.yaml`. */
export async function SocialLinks({ className }: { className?: string }) {
  const { profile, dict } = await getI18n();
  const { social } = dict;
  const socials = [
    { label: social.github, href: profile.links.github, Icon: GitHub },
    { label: social.linkedin, href: profile.links.linkedin, Icon: LinkedIn },
    { label: social.email, href: profile.mailto, Icon: MailOutlined },
  ];

  return (
    <ul className={cn("flex items-center gap-1", className)}>
      {socials.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
            className="press flex h-8 w-8 items-center justify-center rounded-full text-ink-secondary transition-colors hover:text-accent-interactive"
          >
            <Icon aria-hidden="true" sx={{ fontSize: 17 }} />
          </a>
        </li>
      ))}
    </ul>
  );
}
