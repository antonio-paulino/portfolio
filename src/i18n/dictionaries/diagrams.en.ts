/** Labels drawn inside the inline project diagrams (`components/diagrams/`). Code names stay as written. */
export const diagrams = {
  codeRunner: {
    client: "Client",
    clientRole: ".py programs",
    manager: "ManagerServer",
    managerRole: "shares out the clients",
    getServer: "get a server",
    register: "register",
    submit: "submit",
    result: "get result",
    state: "state",
    redisRole: "request state",
    container: "container",
    description:
      "CodeRunner architecture. RunServers register with the ManagerServer, which gives each client one of them. The client submits a Python program to that RunServer and later gets the result from it. Each RunServer runs every program in its own container and keeps the state of the requests in Redis, shared by all the servers.",
  },
  instantMessaging: {
    web: "Web client",
    send: "send",
    events: "server-sent events",
    store: "store",
    databaseRole: "every channel",
    copy: "save a copy",
    copyRole: "to read offline",
    description:
      "Instant Messaging architecture. The web client and Chimp, the Android app, send messages to the same API, which stores them in PostgreSQL and pushes each new one to every client through an open stream of server-sent events. Chimp also saves a copy of its channels and messages in Firestore, to read them with no network.",
  },
};
