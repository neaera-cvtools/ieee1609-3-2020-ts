// Tests the codec on made-up values of every type, from values-uper.tsv in UPER and from values-oer.tsv in
// OER.  See vectors.ts for the file format.
import * as bridge from "../src/ieee16093/r2020/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of every type in UPER", "./values-uper.tsv", "uper", 380);
testVectors(bridge, "made-up values of every type in OER", "./values-oer.tsv", "oer", 380);
