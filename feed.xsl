<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
<xsl:output method="html" encoding="utf-8" indent="yes"/>
<xsl:template match="/">
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>订阅 — Jamal · 唐哲马的思考与方法</title>
<style>
body{margin:0;background:#111009;color:#f0ece3;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.8}
main{max-width:760px;margin:0 auto;padding:64px 24px 90px}
.kicker{color:#dda660;letter-spacing:.18em;font-size:12px}
h1{font-size:clamp(30px,6vw,46px);margin:12px 0 14px;letter-spacing:-.02em}
p{color:#c9c4ba}
.card{border:1px solid rgba(240,236,227,.15);border-radius:18px;background:rgba(240,236,227,.03);padding:24px;margin:28px 0}
code{display:block;background:rgba(0,0,0,.4);border:1px solid rgba(240,236,227,.16);border-radius:12px;padding:14px;word-break:break-all;font-size:13px;color:#e6e1d6;user-select:all}
.btn{display:inline-block;margin-top:16px;padding:12px 24px;border:1px solid rgba(221,166,96,.65);border-radius:999px;color:#dda660;text-decoration:none;font-weight:600}
ul{list-style:none;margin:0;padding:0;display:grid;gap:10px}
li a{display:block;border:1px solid rgba(240,236,227,.13);border-radius:12px;padding:14px 18px;color:#f0ece3;text-decoration:none;background:rgba(240,236,227,.025)}
li a:hover{border-color:rgba(221,166,96,.6)}
li .s{display:block;color:#a8a49d;font-size:14px;margin-top:4px}
li time{color:#a8a49d;font-size:12px}
</style>
</head>
<body>
<main>
<span class="kicker">SUBSCRIBE / RSS</span>
<h1>这是订阅源，不是网页</h1>
<p>你打开的是 RSS 订阅地址。把它复制到任意 RSS 阅读器的“添加订阅”里，新文章和判断账本结算会自动送到你那里。想看说明和一键添加入口，去订阅页。</p>
<div class="card">
<code>https://tzm1111.github.io/jamal-tzbaby/feed.xml</code>
<a class="btn" href="https://tzm1111.github.io/jamal-tzbaby/subscribe/">去订阅页 →</a>
</div>
<h2>最近的文章</h2>
<ul>
<xsl:for-each select="atom:feed/atom:entry">
<li>
<a href="{atom:link/@href}">
<xsl:value-of select="atom:title"/>
<span class="s"><xsl:value-of select="atom:summary"/></span>
<time><xsl:value-of select="substring(atom:updated,1,10)"/></time>
</a>
</li>
</xsl:for-each>
</ul>
</main>
</body>
</html>
</xsl:template>
</xsl:stylesheet>
