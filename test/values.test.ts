import * as bridge from "../src/ieee16093/r2020/bridge.ts";
import { testVectors } from "./vectors.ts";

testVectors(bridge, "made-up values of the types of every module in UPER", "./values-uper.tsv", "uper", 380);
testVectors(bridge, "made-up values of the types of every module in OER", "./values-oer.tsv", "oer", 380);
