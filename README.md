# ieee1609-3-2020-ts

The types and codecs of IEEE 1609.3-2020, in TypeScript.  asn1jvm, [Neaera Consulting](https://neaeraconsulting.com)'s in-house
ASN.1 compiler, generated them from the standard's ASN.1.  [`pcap-decoders`](https://github.com/neaera-cvtools/pcap-decoders) uses them
to decode WSM headers and WAVE Service Advertisements.

## What's in it

`src/ieee16093/r2020` has a folder for each ASN.1 module: the five `Ieee1609Dot3*` modules, and the IEEE 1609.2, IEEE 1609.2.1,
ETSI and 3GPP modules that they need.  Each folder has a file for each type, and these:

| File | What it is |
|---|---|
| `UperCodec.ts` | UPER, which WSMs and WSAs use |
| `OerCodec.ts` | OER |
| `JerCodec.ts` | JER, the JSON encoding |
| `Checks.ts` | The constraints of the types |

`bridge.ts` reaches any type by name, with values as JER text and hex.  `src/cli.ts` runs it from the command line.

The codecs need [`asn1ts-runtime`](https://github.com/neaera-asn1-compiler/asn1ts-runtime).  They import it by a relative path, so clone it
into a folder named `asn1ts-runtime`, next to this one.

## Use

This needs no build.  With Node.js 22.6 or later:

```
$ npm run --silent codec -- decode Ieee1609Dot3Wsm.ShortMsgNpdu uper 03007f13038010d7f26a6723efa682dfcfb18acfbe06cf
{"ok":true,"value":"{\"subtype\":{\"nullNetworking\":{\"version\":3}},\"transport\":{\"bcMode\":{\"addrInfo\":{\"content\":127}}},\"body\":\"038010D7F26A6723EFA682DFCFB18ACFBE06CF\"}","violations":[]}
```

`types` lists the type names.  `encode TYPE ENCODING JSON` does the opposite of `decode`.  The encoding is `uper` or `oer`.

In TypeScript, each module has its types in `index.ts`, and the codecs and checks of a type have its name:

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

## Build and test

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

The tests need nothing from outside the project but the runtime:

- `values.test.ts` reads and writes 2,167 values of 392 types in UPER, and 2,169 of 393 types in OER, with their JER, and
  checks their constraints.
- `types.test.ts` uses the types and codecs as above, and `cli.test.ts` the command line.

The values are made up, and most of what is in them is random.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
