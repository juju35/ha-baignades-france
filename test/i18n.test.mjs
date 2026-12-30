import {test} from "node:test";
import assert from "node:assert/strict";
import {STRINGS} from "../src/baignades-card/i18n/strings.js";
import {readFileSync} from "node:fs";
test("translation parity and no filled buttons",()=>{
 assert.equal(Object.keys(STRINGS).length,22);
 for(const [code,table] of Object.entries(STRINGS)){
   assert.deepEqual(Object.keys(table),Object.keys(STRINGS.en));
   assert.ok(Object.values(table).every(Boolean));
   assert.ok(JSON.parse(readFileSync(`custom_components/baignades_france/translations/${code}.json`)).config);
 }
 const css=readFileSync("src/baignades-card/styles.js","utf8");
 assert.match(css,/button\{[^}]*background:transparent/);
 assert.match(css,/button:hover\{[^}]*8%,transparent/);
});
