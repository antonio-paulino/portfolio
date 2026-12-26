import type { contactForm as en } from "./contact-form.en";

export const contactForm: typeof en = {
  intro: "Ou escreve aqui e a mensagem chega à minha caixa de correio:",
  name: "Nome",
  email: "Email",
  emailHint: "Para te poder responder.",
  message: "Mensagem",
  send: "Enviar mensagem",
  sending: "A enviar…",
  sent: "Obrigado, a mensagem foi enviada. Respondo por email.",
  invalid: {
    name: "Escreve o teu nome.",
    email: "Escreve um endereço de email válido.",
    message: "Escreve uma mensagem com pelo menos 10 caracteres.",
  },
  challenge: "Não foi possível confirmar que não és um bot. Espera pela verificação acima do botão e envia de novo.",
  challengeLabel: "Verificação anti-spam",
  limited:"Demasiadas mensagens a partir daqui. Tenta de novo daqui a uma hora, ou escreve para o email acima.",
  failed: "Não foi possível enviar a mensagem. Tenta de novo, ou escreve para o email acima.",
  honeypot: "Deixa este campo vazio",
};
