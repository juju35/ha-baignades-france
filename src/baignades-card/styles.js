export const styles = `
:host{display:block;container-type:inline-size}
*{box-sizing:border-box}
ha-card{display:block;background:var(--ha-card-background,var(--card-background-color,#fff));overflow:hidden;color:var(--primary-text-color,#183346);font:14px/1.35 Roboto,-apple-system,sans-serif}
article{--ink:var(--primary-text-color,#183346);--blue:#077697;--red:#b83039;--gray:var(--secondary-text-color,#556979)}
.dark{--blue:#75d7ff;--red:#ff9999;--gray:var(--secondary-text-color,#bac8d1)}
header,.tile,footer{display:flex;align-items:center;gap:10px}
header{--ink:#183346;--blue:#07617d;--red:#b0232c;--gray:#40596b;--wash:#f4fbff;--pill:#ffffffd9;position:relative;height:90px;padding:0 12px 6px;overflow:hidden;color:var(--ink)}
header.night{--ink:#f1f7ff;--blue:#8fdcff;--red:#ffb0b0;--gray:#d5e1f0;--wash:#14203c;--pill:#14203ccc}
header>*{position:relative}
header .sea{position:absolute;inset:0;width:100%;height:90px}
header::before{content:"";position:absolute;z-index:1;inset:0;background:linear-gradient(90deg,var(--wash) 0 25%,color-mix(in srgb,var(--wash) 75%,transparent) 38%,transparent 50%)}
header i,header div,header>span,.zoom{z-index:2}
i{display:grid;place-items:center;flex:none;width:40px;height:40px;border-radius:50%;background:color-mix(in srgb,currentColor 12%,transparent);color:var(--blue)}
span{margin-left:auto;font-size:12px;font-weight:600;background:color-mix(in srgb,currentColor 10%,transparent);padding:4px 8px;border-radius:18px;color:var(--blue);white-space:nowrap}
b{display:block;overflow-wrap:anywhere;color:var(--ink)}
small,p{color:var(--gray);font-size:13px}
.tile{padding:10px;background:color-mix(in srgb,var(--ink) 5%,transparent);border-radius:10px;margin:8px 0;color:var(--blue)}
.tile[data-site]{cursor:pointer}
.tile[data-site]:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
header b{font-size:16px}
main{padding:0 14px 14px}footer{justify-content:space-between;margin-top:12px}
button{border:1px solid color-mix(in srgb,var(--ink) 18%,transparent);border-radius:22px;padding:8px 12px;background:transparent;color:var(--blue);font-weight:600;cursor:pointer}
button:hover{background:color-mix(in srgb,var(--blue) 8%,transparent)}
.alert i,.alert span,.alert{color:var(--red)}.idle i,.idle span,.idle{color:var(--gray)}
@media(max-width:360px){.list{max-height:300px!important}}.list{max-height:450px;overflow:auto;scrollbar-width:thin}
header div,.tile div{flex:1;min-width:0}
.summary small{display:block}.summary{color:var(--ink);font-size:13px}a{color:var(--blue)}.tile span{white-space:normal;overflow-wrap:anywhere;max-width:45%}
header .zoom{display:grid;place-items:center;position:absolute;top:5px;right:5px;width:24px;height:24px;padding:0;border:0;border-radius:50%;color:#33506b;background:rgba(255,255,255,.55);box-shadow:inset 0 0 0 1px rgba(255,255,255,.7);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
header .zoom:hover{background:rgba(255,255,255,.75)}
header.night .zoom{color:#fff;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)}
header.night .zoom:hover{background:rgba(255,255,255,.22)}
header>span{position:absolute;top:6px;right:8px;max-width:40%;padding:3px 8px;overflow:hidden;text-overflow:ellipsis;background:var(--pill)}
header:has(.zoom)>span{right:34px}
.tile,.tile b{font-size:13px}
.tile{--tone:var(--blue)}
.good{--tone:#14724e}.fair{--tone:#945200}.alert{--tone:var(--red)}.idle{--tone:var(--gray)}
.dark .good{--tone:#71e1ad}.dark .fair{--tone:#ffd089}
.tile i,.tile span,.tile .summary{color:var(--tone)}
.tile .summary .alert{color:var(--red)}
.tile span,header span{text-align:center}
.tile:focus-visible,button:focus-visible{outline:2px solid var(--blue);outline-offset:-2px}
.summary{overflow-wrap:anywhere}
header div{flex:0 1 auto;max-width:calc(100% - 262px)}
header b,header small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;overflow-wrap:normal}
header small{display:block;font-size:12px}
.flag{transform-origin:283px 25px}.boat{transform-origin:0 22px}
@media(prefers-reduced-motion:no-preference){
  .flag{animation:bf-flag 1.5s ease-in-out infinite}
  .boat{animation:bf-boat 3s ease-in-out infinite}
  /* A pixel at a time: the water is the widest layer, and the only one that costs when it is drawn sixty times a second. */
  .rip{animation:bf-rip 9s steps(81) infinite}
}
@keyframes bf-flag{0%,100%{transform:none}25%{transform:skewY(5deg) scaleX(.93)}50%{transform:skewY(-3deg) scaleX(1.03)}75%{transform:skewY(3deg) scaleX(.96)}}
@keyframes bf-boat{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(1px)}}
/* 81 px: the width of the pattern, so that the loop has no seam. */
@keyframes bf-rip{to{transform:translateX(81px)}}
@container(max-width:430px){
  header .sea{width:calc(100% + 44px)}
  header div{max-width:calc(100% - 218px)}
  header b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;white-space:normal;font-size:15px;line-height:17px}
}
@container(max-width:400px){
  header{padding:0 8px 6px;gap:8px}
  main{padding-inline:10px}
  .tile{gap:7px;padding:9px}
  .tile span{max-width:36%}
}
@container(max-width:345px){
  header .sea{width:calc(100% + 80px)}
  header div{max-width:calc(100% - 180px)}
  header>span{max-width:34%}
}
`;
