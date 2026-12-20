// Tests the generated TypeScript types and codecs directly, without bridge.ts.  It encodes a short message and a
// service advertisement as UPER and JER, decodes them again, and checks their constraints.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Jer, Uper, checkConstraints } from "../../asn1ts-runtime/src/index.ts";
import * as WsaChecks from "../src/ieee16093/r2020/Ieee1609Dot3Wsa/Checks.ts";
import type { SrvAdvMsg } from "../src/ieee16093/r2020/Ieee1609Dot3Wsa/index.ts";
import * as WsaJer from "../src/ieee16093/r2020/Ieee1609Dot3Wsa/JerCodec.ts";
import * as WsaUper from "../src/ieee16093/r2020/Ieee1609Dot3Wsa/UperCodec.ts";
import * as WsmChecks from "../src/ieee16093/r2020/Ieee1609Dot3Wsm/Checks.ts";
import type { ShortMsgNpdu } from "../src/ieee16093/r2020/Ieee1609Dot3Wsm/index.ts";
import * as WsmJer from "../src/ieee16093/r2020/Ieee1609Dot3Wsm/JerCodec.ts";
import * as WsmUper from "../src/ieee16093/r2020/Ieee1609Dot3Wsm/UperCodec.ts";

// A WAVE Short Message (WSM): version 3, PSID 0x20, and a body of 5 octets.  WSM_HEX is its UPER.
const WSM: ShortMsgNpdu = {
  subtype: { kind: "nullNetworking", value: { version: 3 } },
  transport: { kind: "bcMode", value: { addrInfo: { kind: "content", value: 32 } } },
  body: Uint8Array.of(3, 128, 2, 10, 11),
};
const WSM_HEX = "030020050380020A0B";

// A WAVE Service Advertisement (WSA) with two extensions, a repeat rate and an advertiser identifier
const WSA: SrvAdvMsg = {
  version: 3,
  body: {
    changeCount: { saID: 1, contentCount: 2 },
    extensions: [
      { extensionId: 17, value: { kind: "RepeatRate", value: 50 } },
      { extensionId: 7, value: { kind: "AdvertiserIdentifier", value: "fruit stand" } },
    ],
  },
};

test("a short message is written and read", () => {
  assert.deepEqual(checkConstraints(WsmChecks.ShortMsgNpdu, WSM), []);
  assert.equal(Uper.encodeHex(WsmUper.ShortMsgNpdu, WSM).toUpperCase(), WSM_HEX);
  assert.deepEqual(Uper.decodeHex(WsmUper.ShortMsgNpdu, WSM_HEX), WSM);
  assert.deepEqual(Jer.decode(WsmJer.ShortMsgNpdu, Jer.encode(WsmJer.ShortMsgNpdu, WSM)), WSM);
});

test("a service advertisement with extensions is written and read", () => {
  assert.deepEqual(checkConstraints(WsaChecks.SrvAdvMsg, WSA), []);
  assert.deepEqual(Uper.decodeHex(WsaUper.SrvAdvMsg, Uper.encodeHex(WsaUper.SrvAdvMsg, WSA)), WSA);
  assert.deepEqual(Jer.decode(WsaJer.SrvAdvMsg, Jer.encode(WsaJer.SrvAdvMsg, WSA)), WSA);
});

test("a value out of its range is reported, and isn't written", () => {
  const wrong: SrvAdvMsg = { ...WSA, body: { ...WSA.body, changeCount: { saID: 16, contentCount: 2 } } };
  const violations = checkConstraints(WsaChecks.SrvAdvMsg, wrong);
  assert.equal(violations.length, 1, violations.join("\n"));
  assert.match(violations[0]!, /saID: 16/);
  assert.throws(() => Uper.encodeHex(WsaUper.SrvAdvMsg, wrong));
});

test("a message that is cut short isn't read", () => {
  assert.throws(() => Uper.decodeHex(WsmUper.ShortMsgNpdu, WSM_HEX.substring(0, 12)));
});
