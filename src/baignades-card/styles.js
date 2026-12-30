export const styles = `
:host{display:block;container-type:inline-size}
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
header button{display:grid;place-items:center;flex:none;width:32px;height:32px;padding:0}
header span{max-width:36%;white-space:normal;overflow-wrap:anywhere}
.tile,.tile b{font-size:13px}
.tile{--tone:var(--blue)}
.good{--tone:#14724e}.fair{--tone:#945200}.alert{--tone:var(--red)}.idle{--tone:var(--gray)}
.dark .good{--tone:#71e1ad}.dark .fair{--tone:#ffd089}
.tile i,.tile span,.tile .summary{color:var(--tone)}
.tile .summary .alert{color:var(--red)}
.tile span,header span{text-align:center}
.tile:focus-visible,button:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}
.summary{overflow-wrap:anywhere}
header div{padding-top:1px}
header span{margin-top:1px}
@container(max-width:400px){
  header{display:grid;grid-template-columns:40px minmax(0,1fr) auto;column-gap:8px;row-gap:3px;padding:12px}
  header:has(button){grid-template-columns:40px minmax(0,1fr) auto 32px}
  header div{display:contents}
  header i{grid-row:1/3}
  header small{grid-row:2;grid-column:2/-1;overflow-wrap:anywhere}
  header span{max-width:90px;padding:4px 6px}
  header b{font-size:15px}
  main{padding-inline:10px}
  .tile{gap:7px;padding:9px}
  .tile span{max-width:36%}
}
`;
