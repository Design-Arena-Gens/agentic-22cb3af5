"use client";
import { useEffect, useMemo, useRef, useState } from "react";

const PRESETS = [
  { id: "neon-wave", name: "Neon Wave", bg: (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#0f1726");
      grad.addColorStop(1, "#06121a");
      ctx.fillStyle = grad; ctx.fillRect(0,0,w,h);
      // glow stripes
      for (let i=0; i<8; i++) {
        const y = (h/8)*i + 40;
        const g = ctx.createLinearGradient(0, y-40, 0, y+40);
        g.addColorStop(0, "rgba(126, 167, 255, 0)");
        g.addColorStop(0.5, "rgba(126, 167, 255, 0.08)");
        g.addColorStop(1, "rgba(126, 167, 255, 0)");
        ctx.fillStyle = g; ctx.fillRect(0, y-60, w, 120);
      }
    }, accent: "#5ef0c6" },
  { id: "sunset-glass", name: "Sunset Glass", bg: (ctx, w, h) => {
      const g1 = ctx.createLinearGradient(0,0,w,h);
      g1.addColorStop(0, "#1a1030");
      g1.addColorStop(1, "#27120f");
      ctx.fillStyle = g1; ctx.fillRect(0,0,w,h);
      const sun = ctx.createRadialGradient(w*0.8,h*0.2,10,w*0.8,h*0.2,h*0.6);
      sun.addColorStop(0, "rgba(255,184,107,0.8)");
      sun.addColorStop(1, "rgba(255,184,107,0)");
      ctx.fillStyle = sun; ctx.fillRect(0,0,w,h);
    }, accent: "#ffb86b" },
  { id: "mint-grid", name: "Mint Grid", bg: (ctx, w, h) => {
      ctx.fillStyle = "#0b151e"; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle = "#11324a"; ctx.lineWidth = 1;
      for (let i=0;i<w;i+=40){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke();}
      for (let j=0;j<h;j+=40){ctx.beginPath();ctx.moveTo(0,j);ctx.lineTo(w,j);ctx.stroke();}
    }, accent: "#5ef0c6" },
  { id: "royal-gradient", name: "Royal Gradient", bg: (ctx, w, h) => {
      const g = ctx.createLinearGradient(0,0,w,h);
      g.addColorStop(0, "#0e1320");
      g.addColorStop(1, "#0e1a2a");
      ctx.fillStyle = g; ctx.fillRect(0,0,w,h);
      const aura = ctx.createRadialGradient(w*0.3,h*0.7,10,w*0.3,h*0.7,h*0.6);
      aura.addColorStop(0, "rgba(126,167,255,0.5)");
      aura.addColorStop(1, "rgba(126,167,255,0)");
      ctx.fillStyle = aura; ctx.fillRect(0,0,w,h);
    }, accent: "#7ca7ff" },
];

const RATIOS = [
  { id: "1:1", w: 1024, h: 1024 },
  { id: "4:5", w: 1600, h: 2000 },
  { id: "16:9", w: 1920, h: 1080 },
  { id: "9:16", w: 1080, h: 1920 },
];

export default function Page(){
  const canvasRef = useRef(null);
  const [image, setImage] = useState(null);
  const [presetId, setPresetId] = useState(PRESETS[0].id);
  const [headline, setHeadline] = useState("New Arrival");
  const [subhead, setSubhead] = useState("Limited-time offer. Elevate your brand.");
  const [badge, setBadge] = useState("-20% OFF");
  const [accent, setAccent] = useState(PRESETS[0].accent);
  const [shadow, setShadow] = useState(28);
  const [scale, setScale] = useState(0.9);
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [toast, setToast] = useState("");

  const preset = useMemo(()=> PRESETS.find(p=>p.id===presetId) || PRESETS[0], [presetId]);

  useEffect(()=>{ setAccent(preset.accent); }, [presetId]);

  useEffect(()=>{
    const canvas = canvasRef.current; if(!canvas) return;
    canvas.width = ratio.w; canvas.height = ratio.h;
    const ctx = canvas.getContext("2d");
    // background preset
    preset.bg(ctx, canvas.width, canvas.height);

    // soft vignette
    const vg = ctx.createRadialGradient(canvas.width/2, canvas.height/2, Math.min(canvas.width,canvas.height)*0.1, canvas.width/2, canvas.height/2, Math.max(canvas.width,canvas.height)*0.8);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = vg; ctx.fillRect(0,0,canvas.width,canvas.height);

    // decorative shapes
    ctx.save();
    ctx.globalAlpha = 0.12; ctx.fillStyle = accent;
    const r = Math.min(canvas.width, canvas.height)*0.4;
    ctx.beginPath(); ctx.arc(canvas.width*0.2, canvas.height*0.25, r*0.35, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(canvas.width*0.85, canvas.height*0.85, r*0.5, 0, Math.PI*2); ctx.fill();
    ctx.restore();

    // product shadow
    if (image) {
      const imgW = image.width; const imgH = image.height;
      const targetW = canvas.width * scale;
      const ratioImg = imgH/imgW;
      const targetH = targetW * ratioImg;
      const x = (canvas.width - targetW)/2;
      const y = (canvas.height - targetH)/2;

      ctx.save();
      ctx.filter = `blur(${shadow}px)`;
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = "#000";
      ctx.fillRect(x+shadow*0.2, y+targetH*0.82, targetW-shadow*0.4, targetH*0.2);
      ctx.restore();

      // product
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = shadow*0.6;
      ctx.drawImage(image, x, y, targetW, targetH);
      ctx.restore();
    }

    // texts
    const pad = Math.min(canvas.width, canvas.height) * 0.06;
    ctx.fillStyle = "#e6edf3";
    ctx.textBaseline = "top";

    // headline
    ctx.font = `${Math.floor(canvas.width*0.06)}px Inter, sans-serif`;
    ctx.fillStyle = "#e6edf3";
    ctx.fillText(headline, pad, pad);

    // subhead
    ctx.globalAlpha = 0.85;
    ctx.font = `${Math.floor(canvas.width*0.028)}px Inter, sans-serif`;
    wrapText(ctx, subhead, pad, pad + Math.floor(canvas.width*0.08), canvas.width - pad*2, Math.floor(canvas.width*0.04));
    ctx.globalAlpha = 1;

    // badge
    const badgeFontSize = Math.floor(canvas.width*0.035);
    ctx.font = `800 ${badgeFontSize}px Inter, sans-serif`;
    const badgeWidth = ctx.measureText(badge).width + badgeFontSize*1.6;
    const badgeHeight = badgeFontSize*1.9;
    const bx = canvas.width - pad - badgeWidth;
    const by = pad;
    roundRect(ctx, bx, by, badgeWidth, badgeHeight, badgeHeight/2);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#04251b";
    ctx.textBaseline = "middle";
    ctx.fillText(badge, bx + badgeFontSize*0.8, by + badgeHeight/2 + 1);
  }, [image, presetId, headline, subhead, badge, accent, shadow, scale, ratio]);

  function onUpload(e){
    const file = e.target.files?.[0]; if(!file) return;
    const img = new Image();
    img.onload = ()=> setImage(img);
    img.onerror = ()=> setToast("Failed to load image");
    img.src = URL.createObjectURL(file);
  }

  function download(){
    const canvas = canvasRef.current; if(!canvas) return;
    const link = document.createElement("a");
    const stamp = new Date().toISOString().replace(/[:.]/g, "");
    link.download = `product-image-${ratio.id}-${stamp}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    setToast("Image downloaded");
    setTimeout(()=>setToast(""), 3000);
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight){
    const words = text.split(" ");
    let line = ""; let cy = y;
    for (let n=0; n<words.length; n++){
      const test = line + words[n] + " ";
      const w = ctx.measureText(test).width;
      if (w > maxWidth && n>0) {
        ctx.fillText(line, x, cy);
        line = words[n] + " ";
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function roundRect(ctx, x, y, w, h, r){
    const radius = Math.min(r, h/2, w/2);
    ctx.beginPath();
    ctx.moveTo(x+radius, y);
    ctx.arcTo(x+w, y, x+w, y+h, radius);
    ctx.arcTo(x+w, y+h, x, y+h, radius);
    ctx.arcTo(x, y+h, x, y, radius);
    ctx.arcTo(x, y, x+w, y, radius);
    ctx.closePath();
  }

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <div className="logo" />
          <div>
            <div className="title">Product Image Studio</div>
            <div className="subtitle">Create attractive marketing visuals in seconds</div>
          </div>
        </div>
        <span className="badge">BETA</span>
      </div>

      <div className="main">
        <div className="panel controls">
          <div className="control-group">
            <div className="control-label"><span>Product image</span><span className="help">PNG with transparent bg recommended</span></div>
            <input className="input" type="file" accept="image/*" onChange={onUpload} />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Template</span><span className="help">Choose a background preset</span></div>
            <div className="pills">
              {PRESETS.map(p=> (
                <button key={p.id} className={`pill ${presetId===p.id?"active":""}`} onClick={()=>setPresetId(p.id)}>{p.name}</button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <div className="control-label"><span>Headline</span><span className="help">Top-left bold title</span></div>
            <input className="input" value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="Headline" />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Subhead</span><span className="help">Supporting copy below headline</span></div>
            <textarea className="input" rows={3} value={subhead} onChange={e=>setSubhead(e.target.value)} placeholder="Sub copy" />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Badge</span><span className="help">High-contrast callout</span></div>
            <input className="input" value={badge} onChange={e=>setBadge(e.target.value)} placeholder="Badge text" />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Accent</span><span className="help">Template accent color</span></div>
            <div className="row">
              <input className="input" type="color" value={accent} onChange={e=>setAccent(e.target.value)} />
              <button className="btn" onClick={()=>setAccent(preset.accent)}>Reset</button>
            </div>
          </div>

          <div className="control-group">
            <div className="control-label"><span>Product scale</span><span className="help small">{Math.round(scale*100)}%</span></div>
            <input type="range" min="0.5" max="1.2" step="0.01" value={scale} onChange={e=>setScale(parseFloat(e.target.value))} />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Shadow strength</span><span className="help small">{shadow}px</span></div>
            <input type="range" min="0" max="64" step="1" value={shadow} onChange={e=>setShadow(parseInt(e.target.value))} />
          </div>

          <div className="control-group">
            <div className="control-label"><span>Aspect ratio</span><span className="help">Export resolution</span></div>
            <div className="pills">
              {RATIOS.map(r => (
                <button key={r.id} className={`pill ${ratio.id===r.id?"active":""}`} onClick={()=>setRatio(r)}>{r.id}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="panel canvas-wrap">
          <div className="canvas-stage">
            <canvas ref={canvasRef} />
          </div>
          <div className="footer-actions">
            <button className="btn" onClick={()=>{setImage(null); setToast("Canvas cleared"); setTimeout(()=>setToast(""),1500);}}>Clear</button>
            <button className="btn btn-primary" onClick={download}>Download PNG</button>
          </div>
        </div>
      </div>

      {toast && <div className="toast">{toast}</div>}

      <div style={{marginTop:24}} className="panel" >
        <div style={{padding:16}} className="help">
          Tip: For best results, upload a high-resolution PNG with a transparent background. Try different templates, colors, and aspect ratios for feeds, stories, and ads.
          <div style={{marginTop:6}}>
            Built for instant deployment to <a className="link" href="https://vercel.com" target="_blank" rel="noreferrer">Vercel</a>.
          </div>
        </div>
      </div>
    </div>
  );
}
