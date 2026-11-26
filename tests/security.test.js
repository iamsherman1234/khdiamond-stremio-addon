"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { requireSecret, publicBase, isUserToken, registrationLimiter, atomicPrivateJSON } = require("../lib/security");
const { SimpleCache } = require("../lib/cache");
test("require random-length configured key; no default",()=>{assert.throws(()=>requireSecret("", "KEY"));assert.equal(requireSecret("a".repeat(64),"KEY"),"a".repeat(64));});
test("trusted public URL only",()=>{assert.equal(publicBase("https://example.invalid/addon/",7070),"https://example.invalid/addon");assert.throws(()=>publicBase("https://user:pass@example.invalid",7070));assert.throws(()=>publicBase("http://example.invalid",7070));});
test("legacy tokens rejected",()=>{assert.equal(isUserToken("a".repeat(16)),false);assert.equal(isUserToken("a".repeat(64)),true);assert.equal(isUserToken("__proto__"),false);});
test("bounded registration limiter",()=>{let time=0;const allow=registrationLimiter(2,100,()=>time);assert.equal(allow(),true);assert.equal(allow(),true);assert.equal(allow(),false);time=100;assert.equal(allow(),true);});
test("atomic private UTF-8 store",()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),"khd-test-"));try{const file=path.join(dir,"users.json");atomicPrivateJSON(file,{name:"ខ្មែរ"});assert.deepEqual(JSON.parse(fs.readFileSync(file,"utf8")),{name:"ខ្មែរ"});assert.equal(fs.statSync(file).mode&0o777,0o600);assert.throws(()=>atomicPrivateJSON(file,{n:1n}));assert.deepEqual(JSON.parse(fs.readFileSync(file,"utf8")),{name:"ខ្មែរ"});assert.deepEqual(fs.readdirSync(dir),["users.json"]);}finally{fs.rmSync(dir,{recursive:true,force:true});}});
test("bounded cache LRU",()=>{const cache=new SimpleCache(60,2);cache.set("a",1);cache.set("b",2);cache.get("a");cache.set("c",3);assert.equal(cache.get("b"),null);assert.equal(cache.get("a"),1);});
test("no shared proxy password in HLS source",()=>assert.doesNotMatch(fs.readFileSync(path.join(__dirname,"../lib/hlsProxy.js"),"utf8"),/api_password|mediaflowPassword/));

test("shared data routes are not registered",()=>{const code=fs.readFileSync(path.join(__dirname,"../index.js"),"utf8");assert.doesNotMatch(code,/app\.get\("\/(?:catalog\/|meta\/|stream\/)/);assert.doesNotMatch(code,/app\.get\(\["\/catalog\.json"/);});
test("re-registration uses old record before revoking old token",()=>{const code=fs.readFileSync(path.join(__dirname,"../lib/userManager.js"),"utf8");assert.match(code,/previousUsers\[existingToken\]\.created/);});
