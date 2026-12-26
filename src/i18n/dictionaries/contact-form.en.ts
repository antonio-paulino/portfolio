/** The contact form on /about (passed to the client form as props, not via context). */
export const contactForm = {
  intro: "Or write here and the message lands in my inbox:",
  name: "Name",
  email: "Email",
  emailHint: "So I can reply.",
  message: "Message",
  send: "Send message",
  sending: "Sending…",
  sent: "Thanks, your message was sent. I'll reply by email.",
  invalid: {
    name: "Write your name.",
    email: "Write a valid email address.",
    message: "Write a message of at least 10 characters.",
  },
  challenge: "Couldn't confirm you're not a bot. Wait for the check above the button and send again.",
  /** Accessible name of Cloudflare's check (an iframe). */
  challengeLabel: "Anti-spam check",
  limited:"Too many messages from here. Try again in an hour, or write to the email above.",
  failed: "The message could not be sent. Try again, or write to the email above.",
  /** Label of the hidden anti-spam field; people never see or fill it. */
  honeypot: "Leave this field empty",
};
