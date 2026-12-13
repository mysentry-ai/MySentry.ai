import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const hooks = vi.hoisted(() => ({ values: [] as unknown[], cursor: 0 }));
vi.mock("react", async (original) => ({
  ...await original<typeof import("react")>(),
  useState: (initial: unknown) => {
    const i=hooks.cursor++;
    if (!(i in hooks.values)) hooks.values[i]=typeof initial==="function"?initial():initial;
    return [hooks.values[i],(next: unknown)=>{hooks.values[i]=typeof next==="function"?next(hooks.values[i]):next;}];
  },
  useMemo: (f:()=>unknown)=>f(), useCallback:(f:unknown)=>f, useEffect:()=>undefined,useRef:()=>({current:null}),
}));
vi.mock("@/components/Layout",()=>({default:({children}:any)=>children}));
vi.mock("@/components/SEO",()=>({default:()=>null}));
vi.mock("@/components/EmployerDemoModal",()=>({default:()=>null}));
vi.mock("@/components/ui/dialog",()=>({Dialog:()=>null,DialogContent:()=>null}));
vi.mock("@/lib/trpc",()=>({trpc:{demo:{request:{useMutation:()=>({mutate:vi.fn()})}}}}));
vi.mock("@/lib/metaPixel",()=>({trackLeadEvent:vi.fn()}));
import Pricing from "../client/src/pages/Pricing";
type Element=React.ReactElement<any>;
function nodes(n:React.ReactNode):Element[]{if(Array.isArray(n))return n.flatMap(nodes);if(!React.isValidElement(n))return [];return [n as Element,...nodes((n as Element).props.children)];}
function text(n:React.ReactNode):string{if(Array.isArray(n))return n.map(text).join("");if(React.isValidElement(n))return text((n as Element).props.children);return typeof n==="string"||typeof n==="number"?String(n):"";}
function tree(){hooks.cursor=0;return nodes(Pricing());}
function modeButtons(){return tree().filter(e=>e.type==="button"&&["Personal Plans","Enterprise Plans"].includes(text(e.props.children)));}
function render(){hooks.cursor=0;return renderToStaticMarkup(React.createElement(Pricing));}
beforeEach(()=>{hooks.values=[];hooks.cursor=0;vi.stubGlobal("React",React);});afterEach(()=>vi.unstubAllGlobals());
describe("weekly pricing control names without pricing changes",()=>{
 it("announces current mode and preserves both existing click handlers",()=>{
  expect(modeButtons().map(e=>e.props["aria-pressed"])).toEqual([true,false]);
  modeButtons()[1].props.onClick();expect(modeButtons().map(e=>e.props["aria-pressed"])).toEqual([false,true]);
  modeButtons()[0].props.onClick();expect(modeButtons().map(e=>e.props["aria-pressed"])).toEqual([true,false]);
 });
 it("names the enterprise numeric and range inputs",()=>{
  modeButtons()[1].props.onClick();const inputs=tree().filter(e=>e.type==="input"&&["number","range"].includes(e.props.type));
  expect(inputs).toHaveLength(2);expect(inputs.map(e=>e.props["aria-label"])).toEqual(["Number of Employees","Number of Employees"]);
  expect(inputs.map(e=>[e.props.type,e.props.min,e.props.max,e.props.value])).toEqual([["number",2,10000,2],["range",2,500,2]]);
 });
 it("keeps numeric clamping, slider cap and pricing calculation unchanged",()=>{
  modeButtons()[1].props.onClick();const field=()=>tree().find(e=>e.type==="input"&&e.props.type==="number")!;
  field().props.onChange({target:{value:"50"}});expect(render()).toContain("$750.00");
  field().props.onChange({target:{value:"1000"}});expect(field().props.value).toBe(1000);expect(tree().find(e=>e.type==="input"&&e.props.type==="range")!.props.value).toBe(500);
  field().props.onChange({target:{value:"1"}});expect(field().props.value).toBe(2);
  field().props.onChange({target:{value:"20000"}});expect(field().props.value).toBe(10000);
 });
 it("preserves the complete owning source outside four accessibility attributes",()=>{
  const baseline=execFileSync("git",["show","a324bdb510241371acafed3be048b467b389c95e:client/src/pages/Pricing.tsx"],{encoding:"utf8"});
  const source=readFileSync("client/src/pages/Pricing.tsx","utf8");
  const restored=source.replace(/^            aria-pressed=\{mode === "b2[cb]"\}\n/gm,"").replace(/^                    aria-label="Number of Employees"\n/gm,"");
  expect(restored).toBe(baseline);
 });
});
