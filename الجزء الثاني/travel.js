import {advanceTime} from "./systems.js";
export const destinations=[{name:"القاهرة",fare:180,mins:90},{name:"الإسكندرية",fare:260,mins:180},{name:"المنصورة",fare:140,mins:75}];
export function travel(s,name){const d=destinations.find(x=>x.name===name);if(!d)return "الوجهة غير متاحة.";if(s.money<d.fare)return "رصيدك لا يكفي للتذكرة.";s.money-=d.fare;advanceTime(s,d.mins);if(!s.visited.includes(name))s.visited.push(name);s.events.unshift({title:"رحلة إلى "+name,text:"وصلت إلى "+name+"."});return `وصلت ${name}. تكلفة الرحلة ${d.fare} جنيه.`}
