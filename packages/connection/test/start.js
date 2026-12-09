import { EventEmitter } from "@xmpp/events";
import { mockSocket } from "@xmpp/test";

import Connection from "../index.js";

class MockParser extends EventEmitter {}

test("rejects if connection is not offline", () => {
  const conn = new Connection();
  conn.status = "online";
  return conn.start().catch((err) => {
    expect(err instanceof Error).toBe(true);
    expect(err.message).toBe("Connection is not offline");
  });
});

test("does not leave an unhandled rejection if the connection errors while opening", async () => {
  const conn = new Connection({
    service: "xmpp://localhost:5222",
    domain: "example.com",
  });
  conn.Parser = MockParser;
  conn.connect = async () => {
    conn.socket = mockSocket();
    conn._status("connect");
  };

  const error = new Error("socket closed");
  setTimeout(() => conn.emit("error", error), 10);

  await expect(conn.start()).rejects.toBe(error);
  // Jest fails the test on an unhandled rejection; give one the time to surface.
  await new Promise((resolve) => setTimeout(resolve, 10));
});
