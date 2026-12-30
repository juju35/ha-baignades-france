export const styles = `
:host{display:block}
*{box-sizing:border-box}
ha-card{display:block;background:var(--ha-card-background,var(--card-background-color,#fff));overflow:hidden;color:var(--primary-text-color,#183346);font:14px/1.35 Roboto,-apple-system,sans-serif}
article{--ink:var(--primary-text-color,#183346);--blue:#077697;--red:#b83039;--gray:var(--secondary-text-color,#556979)}
.dark{--blue:#75d7ff;--red:#ff9999;--gray:var(--secondary-text-color,#bac8d1)}
header,.tile,footer{display:flex;align-items:center;gap:10px}
header{padding:16px;align-items:flex-start}
i{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,currentColor 12%,transparent);color:var(--blue)}
span{margin-left:auto;font-size:12px;font-weight:600;background:color-mix(in srgb,currentColor 10%,transparent);padding:4px 8px;border-radius:18px;color:var(--blue);white-space:nowrap}
b{display:block;overflow-wrap:anywhere;color:var(--ink)}
small,p{color:var(--gray);font-size:13px}
.tile{padding:10px;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:10px;margin:8px 0;color:var(--blue)}
.tile[data-site]{cursor:pointer}
.tile[data-site]:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
header b{font-size:16px}.sea{display:block;width:100%;height:90px}
main{padding:0 14px 14px}footer{justify-content:space-between;margin-top:12px}
button{border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);border-radius:22px;padding:8px 12px;background:transparent;color:var(--blue);font-weight:600;cursor:pointer}
button:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
.alert i,.alert span,.alert{color:var(--red)}.idle i,.idle span,.idle{color:var(--gray)}
@media(max-width:360px){.list{max-height:300px!important}}.list{max-height:450px;overflow:auto;scrollbar-width:thin}
header div,.tile div{flex:1;min-width:0}
.summary small{display:block}.summary{color:var(--ink);font-size:13px}a{color:var(--blue)}.tile span{white-space:normal;overflow-wrap:anywhere;max-width:45%}
header button{font-size:18px;line-height:20px;padding:4px 8px}
`;
