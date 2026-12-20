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

`types` lists the type names.  `encode TYPE ENCODING JSON` does the opposite of `decode`.

```
npm install --no-package-lock
npm test
npm run typecheck
npm run build
```

`build` makes `dist`, with the runtime in it.  `npm pack` makes `dist` into a package.

## License

Copyright 2026 Neaera Consulting LLC.  Licensed under the [Apache License 2.0](LICENSE).  The runtime that `build` puts in `dist` has its own license, the
Apache License 2.0 with the LLVM Exceptions.
