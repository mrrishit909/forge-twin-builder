// A refused connection must not leave mqtt.js's connack timer armed: it used to throw an uncaught "connack timeout" 2 s later.
// Needs no broker: nothing listens on port 1.
import { expect, it } from "vitest";
import { MqttConnector } from "../src/mqtt-connector.ts";

it("backs off after a refused connection without a stray connack timeout", async () => {
  const errors: Error[] = [];
  const onError = (e: Error) => errors.push(e);
  process.on("uncaughtException", onError);
  const c = new MqttConnector("mqtt://127.0.0.1:1");
  await c.connect();
  expect(c.state).toBe("backoff");
  await new Promise((ok) => setTimeout(ok, 2500)); // past the 2 s connect timeout of every attempt so far
  await c.close();
  process.off("uncaughtException", onError);
  expect(errors.map((e) => e.message)).toEqual([]);
});
