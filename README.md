# ieee1609-3-2020-ts

A TypeScript library that encodes and decodes the messages of IEEE 1609.3-2020, the networking standard for connected vehicles,
and checks their constraints.  It handles every type the standard defines, not only the common WAVE Short Messages (WSM) and WAVE
Service Advertisements (WSA), and every type the standard uses from IEEE 1609.2, IEEE 1609.2.1, ETSI and 3GPP.  The code was
generated from the ASN.1 of the standard by asn1jvm,
[Neaera Consulting's in-house ASN.1 Compiler](https://github.com/neaera-asn1-compiler).  The web tool
[PCAP Decoder](https://cvtools.neaeraconsulting.com/pcap-decoder) uses it to decode WSM headers and WSAs in pcap files.

It handles three encodings:

- **UPER** (Unaligned Packed Encoding Rules), the compact binary encoding that WSM headers and WSAs are sent in.
- **OER** (Octet Encoding Rules), another binary encoding.
- **JER** (JSON Encoding Rules), the same values as JSON.

## What's in it

`src/ieee16093/r2020` has one folder for each ASN.1 module: the five `Ieee1609Dot3*` modules of the standard, and the modules
from IEEE 1609.2, IEEE 1609.2.1, ETSI and 3GPP that they use.  A folder has one file for each type in that module, and five files
that cover all its types:

| File | What it holds |
|---|---|
| `index.ts` | The TypeScript types |
| `UperCodec.ts` | The UPER codec of each type |
| `OerCodec.ts` | The OER codec of each type |
| `JerCodec.ts` | The JER codec of each type |
| `Checks.ts` | The constraint check of each type, such as the range of a number or the size of a list |

In the last four files, the codec or check of a type has the same name as the type, for example `UperCodec.ShortMsgNpdu`.

`bridge.ts` is a text interface for code that doesn't know the types in advance.  Its functions take the name of a type
(`Module.Type`, for example `Ieee1609Dot3Wsm.ShortMsgNpdu`) and a value as text, JER or UPER or OER in hex, and return a JSON
object.  `src/cli.ts` is a command line tool that calls these functions.

The library needs the runtime [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  The code imports the
runtime by a relative path, so clone the runtime into a folder named `asn1ts-runtime` beside this one.

## Use

### The command line

The command line tool runs without a build, with Node.js 22.6 or later.  This command decodes a WSM:

```
$ npm run --silent codec -- decode Ieee1609Dot3Wsm.ShortMsgNpdu uper 03007f13038010d7f26a6723efa682dfcfb18acfbe06cf
{"ok":true,"value":"{\"subtype\":{\"nullNetworking\":{\"version\":3}},\"transport\":{\"bcMode\":{\"addrInfo\":{\"content\":127}}},\"body\":\"038010D7F26A6723EFA682DFCFB18ACFBE06CF\"}","violations":[]}
```

It prints one JSON object, `{"ok":true,"value":...}` with the message in JER, or `{"ok":false,"error":...}`.  The other commands:

- `types` lists the type names.
- `encode TYPE uper JSON` encodes a JER value as UPER in hex.  Use `oer` in place of `uper` for OER.
- An argument that starts with `@`, such as `@message.json`, is read from that file.

### TypeScript

Import the type from `index.ts`, and its codecs and check from the other files of its module:

```ts
import { Jer, Uper, checkConstraints } from "../asn1ts-runtime/src/index.ts";
import * as Checks from "./src/ieee16093/r2020/Ieee1609Dot3Wsm/Checks.ts";
import * as JerCodec from "./src/ieee16093/r2020/Ieee1609Dot3Wsm/JerCodec.ts";
import * as UperCodec from "./src/ieee16093/r2020/Ieee1609Dot3Wsm/UperCodec.ts";

const message = Uper.decodeHex(UperCodec.ShortMsgNpdu, "030020050380020A0B");
if (message.transport.kind === "bcMode") {
  console.log(message.transport.value.addrInfo);                    // { kind: 'content', value: 32 }, the PSID
}
console.log(message.body);                                          // the octets of the message
console.log(Jer.encode(JerCodec.ShortMsgNpdu, message));            // {"subtype":{"nullNetworking":{"version":3}},...
console.log(Uper.encodeHex(UperCodec.ShortMsgNpdu, message));
console.log(checkConstraints(Checks.ShortMsgNpdu, message));        // [], or a description of each violation
```

The functions of `bridge.ts` take and return text:

- `decode(type, encoding, hex, strict)` decodes a value in hex and returns `{"ok":true,"value":...,"violations":[...]}`, where
  the value is JER text.
- `encode(type, encoding, json, strict)` does the opposite: it encodes JER and returns the hex as the value.
- `types()` returns the names of all the types, as a JSON array.

The encoding is `uper` or `oer`.  When `strict` is true, a value outside the root of an extensible constraint counts as a
violation.

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`npm run build` compiles the library into `dist`, with a copy of the runtime.  `npm pack` then makes a package of `dist`.

The tests need nothing outside this project except the runtime:

- `values.test.ts` decodes and encodes 2,167 values of 392 types in UPER, and 2,169 values of 393 types in OER.  It compares
  each value with its JER, and checks its constraints.
- `types.test.ts` uses the types and codecs as in the example above, on a WSM and a WSA.
- `cli.test.ts` runs the command line tool.

The values in the tests are made up, and most of their content is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The copy of the runtime that
`npm run build` puts in `dist` has its own license, the Apache License 2.0 with the LLVM Exceptions.
