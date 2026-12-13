import { readFileSync, writeFileSync } from "node:fs";
const path = "public/assets/AncestralAnniversaryBook-HPs-H20r.js";
let source = readFileSync(path, "utf8");
// All source-domain URLs in this bundle are template literals used for sharing.
source = source.replaceAll(
  "https://lichvietvn.com/",
  "${window.location.origin}/",
);
const marker = "Si=()=>{try{";
if (source.includes(marker))
  source = source.replace(
    marker,
    "Si=async()=>{await window.lvServerLogout?.();try{",
  );
else if (!source.includes("await window.lvServerLogout"))
  throw Error(
    "Logout function changed; inspect the new bundle before patching.",
  );
source = source.replace(
  /Pt=\(i,o=!0\)=>\{.*?\},st=\(\)=>/s,
  "Pt=(i,o=!0)=>window.lvShareBook(t,o?i:[]),st=()=>",
);
source = source.replace(
  "Ki=async i=>{var f;",
  "Ki=async i=>{if((!(t?.familyId)||Vn)&&!(await en(W)))return;var f;",
);
source = source.replace(
  'u=`${window.location.origin}/s/${(t==null?void 0:t.phone)||d.replace(/^(GD-|SDT-|ZALO-|GG-)/,"")}`',
  "u=window.lvShareBook(t)",
);
source = source.replace(
  "bookShortUrl:`${window.location.origin}/s/${io}`",
  "bookShortUrl:L.bookShortUrl||window.lvShareBook({familyId:L.familyId,joinKey:L.joinKey||o})",
);
writeFileSync(path, source);
