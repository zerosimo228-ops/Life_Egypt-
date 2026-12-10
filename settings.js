import {saveSettings,resetSettings} from "./save.js";
export function openSettings(state,refresh){
 const c=document.getElementById("panelContent");document.getElementById("panelTitle").textContent="الإعدادات";
 const row=(label,key,opts)=>`<div class="setting-row"><label>${label}</label><select data-setting="${key}">${opts.map(o=>`<option value="${o[0]}" ${String(state.settings[key])===String(o[0])?"selected":""}>${o[1]}</option>`).join("")}</select></div>`;
 c.innerHTML=row("جودة الرسومات","graphics",[["low","منخفضة"],["medium","متوسطة"],["high","عالية"]])+row("الظلال","shadows",[[true,"تشغيل"],[false,"إيقاف"]])+row("مستوى المؤثرات","sound",[[0,"صامت"],[25,"25%"],[50,"50%"],[75,"75%"],[100,"100%"]])+row("عداد الأداء","showFps",[[false,"إيقاف"],[true,"تشغيل"]])+`<p class="muted">الإعدادات تحفظ على هذا الجهاز. الواجهة عربية حاليًا، والصوت يضبط المؤثرات المولدة فقط. الموسيقى وتغيير اللغة غير متاحين في هذا الإصدار.</p><button class="secondary" id="resetSettings">استعادة الافتراضي</button>`;
 c.querySelectorAll("[data-setting]").forEach(el=>el.onchange=()=>{let v=el.value;if(["shadows","showFps"].includes(el.dataset.setting))v=v==="true";if(["sound","music"].includes(el.dataset.setting))v=Number(v);state.settings[el.dataset.setting]=v;saveSettings(state.settings);refresh();});
 c.querySelector("#resetSettings").onclick=()=>{resetSettings();location.reload();};
}
