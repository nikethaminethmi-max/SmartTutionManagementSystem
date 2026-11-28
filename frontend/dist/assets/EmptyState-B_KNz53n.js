import{k as r,j as e,a3 as x,e as l}from"./index-Ds34wGEd.js";import{C as h}from"./circle-alert-C0PKMHGa.js";/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=r("CalendarX",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}],["path",{d:"m14 14-4 4",key:"rymu2i"}],["path",{d:"m10 14 4 4",key:"3sz06r"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const n=r("Inbox",[["polyline",{points:"22 12 16 12 14 15 10 15 8 12 2 12",key:"o97t9d"}],["path",{d:"M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",key:"oot6mr"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const p=r("SearchX",[["path",{d:"m13.5 8.5-5 5",key:"1cs55j"}],["path",{d:"m8.5 8.5 5 5",key:"a8mexj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]]),y={inbox:n,check:x,calendar:m,search:p,alert:h};function C({icon:o,preset:s="inbox",title:a,message:c,action:t,className:d=""}){const i=o||y[s]||n;return e.jsxs("div",{className:`flex flex-col items-center justify-center text-center py-10 px-4 rounded-xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC]/50 ${d}`,children:[e.jsx("div",{className:"mb-3.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EEF4FC] text-[#2E5A88] border border-[#CADCF7]/60 shadow-xs",children:e.jsx(i,{size:28,strokeWidth:1.8,"aria-hidden":"true"})}),a&&e.jsx("h3",{className:"text-[15px] font-bold text-[#0F172A] mb-1 tracking-tight",children:a}),c&&e.jsx("p",{className:"text-[13px] text-[#64748B] max-w-sm mb-4 leading-relaxed",children:c}),t&&e.jsx(l,{variant:"primary",onClick:t.onClick,className:"h-9 px-4 text-[13px] font-semibold",children:t.label})]})}export{C as E};
