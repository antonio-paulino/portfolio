import type { Dictionary } from "./en";

export const diagrams: Dictionary["diagrams"] = {
  codeRunner: {
    client: "Cliente",
    clientRole: "programas .py",
    manager: "ManagerServer",
    managerRole: "reparte os clientes",
    getServer: "obter servidor",
    register: "registo",
    submit: "submeter",
    result: "obter resultado",
    state: "estado",
    redisRole: "estado dos pedidos",
    container: "contentor",
    description:
      "Arquitetura do CodeRunner. Os RunServers registam-se no ManagerServer, que dá um deles a cada cliente. O cliente submete um programa Python a esse RunServer e, mais tarde, obtém dele o resultado. Cada RunServer corre cada programa no seu próprio contentor e guarda o estado dos pedidos no Redis, partilhado por todos os servidores.",
  },
  instantMessaging: {
    web: "Cliente web",
    send: "enviar",
    events: "server-sent events",
    store: "guardar",
    databaseRole: "todos os canais",
    copy: "guardar cópia",
    copyRole: "ler sem internet",
    description:
      "Arquitetura do Instant Messaging. O cliente web e o Chimp, a aplicação Android, enviam mensagens para a mesma API, que as guarda no PostgreSQL e envia cada mensagem nova a todos os clientes por um stream aberto de server-sent events. O Chimp guarda ainda uma cópia dos canais e das mensagens no Firestore, para os ler sem rede.",
  },
};
