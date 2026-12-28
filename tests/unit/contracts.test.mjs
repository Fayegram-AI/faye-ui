import test from 'node:test';
import assert from 'node:assert/strict';
import {assertIdentifier,assertPortable,parsePortable,canonicalJson,deepFreeze,validateDescriptor} from '@fayegram-ai/faye-ui/contracts';
for(const [label,value]of [['null',null],['number',3],['array',[1,'a',false]],['object',{a:1,b:{c:'x'}}]])test(`portable accepts ${label}`,()=>assert.doesNotThrow(()=>assertPortable(value)));
for(const [label,value]of [['undefined',undefined],['function',()=>{}],['NaN',NaN],['Infinity',Infinity],['bigint',1n],['Date',new Date()],['sparse',Array(2)],['symbol key',{[Symbol('x')]:1}]])test(`portable rejects ${label}`,()=>assert.throws(()=>assertPortable(value)));
test('portable never evaluates object accessors',()=>{let called=false;assert.throws(()=>assertPortable({get value(){called=true;return 1}}));assert.equal(called,false)});
test('portable never evaluates array accessors',()=>{let called=false;const a=[0];Object.defineProperty(a,0,{get(){called=true;return 1}});assert.throws(()=>assertPortable(a));assert.equal(called,false)});
test('prototype pollution keys rejected',()=>assert.throws(()=>parsePortable('{"__proto__":{"polluted":true}}')));
test('cycles rejected',()=>{const value={};value.self=value;assert.throws(()=>assertPortable(value))});
test('byte ceiling counts UTF-8 bytes',()=>assert.throws(()=>parsePortable('"éééé"',8)));
test('UTF-8 limits retain exact ASCII, multibyte, supplementary and lone-surrogate boundaries',()=>{
    for(const value of ['plain','é漢','😀','\ud800']){
        const source=JSON.stringify(value),bytes=new TextEncoder().encode(source).length;
        assert.doesNotThrow(()=>parsePortable(source,bytes));assert.throws(()=>parsePortable(source,bytes-1),/byte limit/);
        assert.doesNotThrow(()=>assertPortable(value,bytes));assert.throws(()=>assertPortable(value,bytes-1),/byte limit/);
    }
    // Parsed lone surrogates serialize as six-character JSON escapes, so both
    // the raw input and its canonical representation must fit the same limit.
    assert.equal(parsePortable('"\ud800"',8),'\ud800');assert.throws(()=>parsePortable('"\ud800"',4),/byte limit/);
});
test('depth ceiling enforced',()=>{let value=0;for(let i=0;i<40;i++)value={value};assert.throws(()=>assertPortable(value))});
test('canonical order deterministic',()=>assert.equal(canonicalJson({b:2,a:{d:4,c:3}}),' {"a":{"c":3,"d":4},"b":2}'.trim()));
test('already frozen parent still freezes children',()=>{const child={x:1};deepFreeze(Object.freeze({child}));assert.ok(Object.isFrozen(child))});
test('deepFreeze handles cycles',()=>{const value={};value.self=value;assert.doesNotThrow(()=>deepFreeze(value))});
for(const bad of ['Upper','a_b','x;body','a..b','', 'x'.repeat(101)])test(`identifier rejects ${JSON.stringify(bad)}`,()=>assert.throws(()=>assertIdentifier(bad,'id')));
test('descriptor duplicate parts rejected',()=>assert.throws(()=>validateDescriptor({schemaVersion:1,name:'button',parts:['root','root']})));
test('descriptor undeclared default rejected',()=>assert.throws(()=>validateDescriptor({schemaVersion:1,name:'button',parts:['root'],defaults:{size:'huge'}})));
test('descriptor unknown keys rejected',()=>assert.throws(()=>validateDescriptor({schemaVersion:1,name:'button',parts:['root'],unknown:true})));
