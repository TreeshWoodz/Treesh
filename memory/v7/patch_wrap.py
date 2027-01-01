import re
p='/app/frontend/public/songcoder.html'; s=open(p).read()
assert "Your music on Treesh." in s
s=s.replace("Your music on Treesh.","Your talent on Treesh.")
i=s.index('</style>\n</head>\n<body')
s=s[:i]+"""/* nothing scrolls sideways: every row wraps or becomes a grid */
.roster{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:16px 8px;overflow:visible;justify-items:center}
.hm-songs{grid-auto-flow:row;grid-template-columns:repeat(8,minmax(0,1fr));overflow:visible}.hm-songs img{width:100%;height:auto;aspect-ratio:1}
.ap-pics,.md-secs,.prs-list,.perf-chips,.st-dock .lyr-tune{flex-wrap:wrap;overflow:visible}
.ap-pics figure,.ap-pics img{max-width:100%}
.st-body #lyr-bar{overflow:visible}.st-body #lyr-bar>*{flex-wrap:wrap !important;width:auto;min-width:0}
.sub-nav .view-seg{overflow:visible}
.code,.lyr-list,.lr-list,.gs-list,.wn-icons,.wnp-rows{overflow-x:hidden}
@media (max-width:1060px){.hm-songs{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (max-width:760px){
  .hm-songs{grid-template-columns:repeat(2,minmax(0,1fr))}.hm-songs button:nth-child(n+5){display:none}
  .cat-tools{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;overflow:visible;margin:0 0 16px;padding:0}
  .cat-tools>*{grid-column:span 2;min-width:0}
  .cat-tools>.search,.cat-tools>.search~.select:last-child{grid-column:1/-1;width:100%}
  .cat-tools>.select{width:100%;min-width:0;min-height:46px;padding-left:14px;padding-right:28px;font-size:14px;text-overflow:ellipsis}
  .cat-tools>.icon-btn,.cat-tools>.btn{width:100%;height:46px;padding-left:8px;padding-right:8px;justify-content:center;border-radius:999px}
  .sub-nav .view-seg{display:flex;width:100%}.sub-nav .view-seg button{flex:1 1 0;min-width:0;padding-left:6px;padding-right:6px}
  .wn-stats{grid-template-columns:1fr 1fr}
}
"""+s[i:]
s=re.sub(r'(<meta name="mad-build" content=")\d[^"]+','\\g<1>2027-01-01 03:00 · v7.4',s,count=1)
open(p,'w').write(s)
