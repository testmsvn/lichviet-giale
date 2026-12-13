import{g as s,V as D}from"./core-lunar-DBWJKLtx.js";function b(n,h,i){const e=h.replace(/\r\n/g,`
`).split(`
`),t=[];for(const g of e){const c=g.trim();if(!c){t.push("");continue}const r=c.split(/\s+/);let a="";for(const u of r){const y=a?`${a} ${u}`:u;n.measureText(y).width>i&&a?(t.push(a),a=u):a=y}a&&t.push(a)}return t}function L(n,h,i){const e=n.createLinearGradient(0,0,0,i);e.addColorStop(0,"#FFFDF7"),e.addColorStop(.5,"#FDF7E7"),e.addColorStop(1,"#F9EED2"),n.fillStyle=e,n.fillRect(0,0,h,i),n.save(),n.translate(h/2,i/2),n.strokeStyle="rgba(180, 83, 9, 0.055)",n.lineWidth=3;for(const g of[120,190,260,330,390])n.beginPath(),n.arc(0,0,g,0,Math.PI*2),n.stroke();for(let g=0;g<16;g++){const c=g*Math.PI/8;n.beginPath(),n.moveTo(Math.cos(c)*60,Math.sin(c)*60),n.lineTo(Math.cos(c)*390,Math.sin(c)*390),n.stroke()}n.restore(),n.strokeStyle="#7F1D1D",n.lineWidth=10,n.strokeRect(22,22,h-44,i-44),n.strokeStyle="#D97706",n.lineWidth=3,n.strokeRect(36,36,h-72,i-72);const t=[[36,36,1,1],[h-36,36,-1,1],[36,i-36,1,-1],[h-36,i-36,-1,-1]];n.strokeStyle="#991B1B",n.lineWidth=4;for(const[g,c,r,a]of t)n.save(),n.translate(g,c),n.scale(r,a),n.beginPath(),n.moveTo(0,52),n.lineTo(52,52),n.lineTo(52,0),n.stroke(),n.strokeStyle="#D97706",n.lineWidth=2.5,n.strokeRect(10,10,26,26),n.restore()}function M(n,h,i,e){const t=i-38;n.strokeStyle="rgba(180, 83, 9, 0.35)",n.lineWidth=2,n.beginPath(),n.moveTo(64,t),n.lineTo(h-64,t),n.stroke();const g=360,c=54,r=h-96-g,a=i-26,u=n.createLinearGradient(r,a,r+g,a+c);u.addColorStop(0,"#650A0A"),u.addColorStop(1,"#991B1B"),n.fillStyle=u,n.beginPath(),n.roundRect(r,a,g,c,27),n.fill(),n.strokeStyle="#F59E0B",n.lineWidth=2,n.stroke();const y=r+30,T=a+27;n.fillStyle="#FBBF24",n.beginPath(),n.arc(y,T,18,0,Math.PI*2),n.fill(),n.fillStyle="#7F1D1D",n.font="900 18px Georgia, serif",n.textAlign="center",n.fillText("✹",y,T+6),n.fillStyle="#FEF08A",n.font="800 19px system-ui, -apple-system, sans-serif",n.textAlign="left",n.fillText("Phùng tộc gia phả • Gia Lễ Cổ Truyền",r+58,a+24),n.fillStyle="#FDE68A",n.font="600 14px system-ui, -apple-system, sans-serif",n.fillText("Xem Ngày Tốt • Văn Khấn • Phong Thủy",r+58,a+43),n.fillStyle="#574235",n.font='italic 600 21px "Noto Serif", Georgia, serif',n.textAlign="left",n.fillText(e,96,i+56)}function $(n,h){const i=document.getElementById("lichviet-share-card-modal");i&&i.remove();const e=document.createElement("div");e.id="lichviet-share-card-modal",e.style.cssText=`
    position: fixed;
    inset: 0;
    z-index: 99999;
    background: rgba(18, 8, 5, 0.88);
    backdrop-filter: blur(5px);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12px;
    overflow-y: auto;
    font-family: system-ui, -apple-system, sans-serif;
  `;const t=()=>{e.parentNode&&e.remove();const T=window;T.__popBackHandler&&T.__popBackHandler("share-card-modal")},g=window;g.__pushBackHandler&&g.__pushBackHandler("share-card-modal",t);const c=document.createElement("div");c.style.cssText=`
    width: 100%;
    max-width: 580px;
    background: linear-gradient(135deg, #650A0A 0%, #8B1E1E 100%);
    border: 2px solid #F59E0B;
    border-radius: 14px;
    padding: 12px 14px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 12px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.45);
    position: sticky;
    top: 0;
    z-index: 10;
  `;const r=document.createElement("button");r.type="button",r.innerHTML="⬅ Quay Lại",r.style.cssText=`
    background: rgba(255,255,255,0.15);
    color: #FEF08A;
    border: 1.5px solid #FBBF24;
    border-radius: 9px;
    padding: 9px 14px;
    font-size: 14px;
    font-weight: 800;
    cursor: pointer;
  `,r.onclick=t;const a=document.createElement("button");a.type="button",a.innerHTML="📤 Gửi Qua Zalo / Chia Sẻ Ngay",a.style.cssText=`
    background: linear-gradient(180deg, #FBBF24 0%, #D97706 100%);
    color: #1C140D;
    border: 2px solid #FEF08A;
    border-radius: 9px;
    padding: 9px 16px;
    font-size: 14px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 3px 10px rgba(0,0,0,0.3);
  `,a.onclick=async()=>{var f;const T=window;if((f=T.LichVietNativeBridge)!=null&&f.shareImageBase64){T.LichVietNativeBridge.shareImageBase64(n,h);return}try{const C=await(await fetch(n)).blob(),p=new File([C],"thiep-lich-viet.png",{type:"image/png"});if(navigator.canShare&&navigator.canShare({files:[p]})){await navigator.share({title:h,text:`${h} - Phùng tộc gia phả Cổ Truyền`,files:[p]});return}}catch{}const o=document.createElement("a");o.href=n,o.download="thiep-lich-viet.png",o.click()},c.appendChild(r),c.appendChild(a);const u=document.createElement("div");u.style.cssText=`
    width: 100%;
    max-width: 580px;
    text-align: center;
    color: #FDE68A;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 10px;
  `,u.textContent='✨ Nhấn "Gửi Qua Zalo" để chia sẻ cho người thân!';const y=document.createElement("img");y.src=n,y.alt=h,y.style.cssText=`
    width: 100%;
    max-width: 580px;
    height: auto;
    border-radius: 12px;
    box-shadow: 0 12px 36px rgba(0,0,0,0.6);
    border: 2px solid #D97706;
  `,e.appendChild(c),e.appendChild(u),e.appendChild(y),document.body.appendChild(e)}function G(n){const e=document.createElement("canvas").getContext("2d");e.font='700 38px "Noto Serif", Georgia, serif';const t=b(e,n.title,900);e.font='600 24px "Noto Serif", Georgia, serif';const g=[];for(const l of n.offerings.slice(0,4)){const d=b(e,`• ${l}`,870);g.push(...d)}const c=b(e,`• Nghi thức: ${n.ritualRule}`,870);e.font='600 27px "Noto Serif", Georgia, serif';const r=b(e,n.bodyText,900),a=68+(g.length+c.length)*35+24,u=r.length*42,y=Math.max(1480,340+t.length*48+a+u+230),T=document.createElement("canvas");T.width=1080,T.height=y;const o=T.getContext("2d");L(o,1080,y);const f=o.createLinearGradient(60,56,1020,185);f.addColorStop(0,"#5C0808"),f.addColorStop(.5,"#8B1E1E"),f.addColorStop(1,"#5C0808"),o.fillStyle=f,o.beginPath(),o.roundRect(60,56,960,128,16),o.fill(),o.strokeStyle="#F59E0B",o.lineWidth=3,o.stroke(),o.fillStyle="#FEF08A",o.font="800 22px system-ui, -apple-system, sans-serif",o.textAlign="center",o.fillText(`❖ THIỆP VĂN KHẤN GIA LỄ CỔ TRUYỀN • ${n.categoryBadge.toUpperCase()} ❖`,1080/2,102),o.fillStyle="#FDE68A",o.font='600 21px "Noto Serif", Georgia, serif',o.fillText(`Dương lịch: ${n.solarDateStr}  |  Âm lịch: ${n.lunarDateStr} (${n.canChiStr})`,1080/2,142),n.ownerInfo&&(o.fillStyle="#FED7AA",o.font='italic 600 19px "Noto Serif", Georgia, serif',o.fillText(n.ownerInfo,1080/2,170));let m=238;o.fillStyle="#7F1D1D",o.font='900 38px "Noto Serif", Georgia, serif',o.textAlign="center";for(const l of t)o.fillText(l,1080/2,m),m+=48;m+=8,o.fillStyle="rgba(254, 243, 199, 0.78)",o.beginPath(),o.roundRect(72,m,936,a,14),o.fill(),o.strokeStyle="#D97706",o.lineWidth=2,o.stroke(),o.fillStyle="#991B1B",o.font='800 25px "Noto Serif", Georgia, serif',o.textAlign="left",o.fillText("1. Sắm Lễ Vật & Phép Tắc Hành Lễ Chu Đáo:",98,m+42);let C=m+80;o.fillStyle="#291D12",o.font='600 23px "Noto Serif", Georgia, serif';for(const l of[...g,...c])o.fillText(l,102,C),C+=35;m+=a+44,o.fillStyle="#991B1B",o.font='800 26px "Noto Serif", Georgia, serif',o.textAlign="left",o.fillText("2. Toàn Văn Bài Khấn Chuẩn Cổ Truyền:",84,m),m+=44,o.fillStyle="#1C140D",o.font='600 27px "Noto Serif", Georgia, serif';for(const l of r){if(!l){m+=20;continue}l.includes("Nam mô A Di Đà Phật")?(o.font='900 28px "Noto Serif", Georgia, serif',o.fillStyle="#7F1D1D",o.fillText(l,88,m),o.font='600 27px "Noto Serif", Georgia, serif',o.fillStyle="#1C140D"):o.fillText(l,88,m),m+=42}M(o,1080,y-115,"✦ Tâm thành lễ khiết – Cầu chúc Gia Đạo Bình An, Vạn Sự Cát Tường ✦");const p=T.toDataURL("image/png");$(p,n.title)}function q(n){const e=document.createElement("canvas");e.width=1080,e.height=1560;const t=e.getContext("2d");L(t,1080,1560);const g=t.createLinearGradient(60,56,1020,200);g.addColorStop(0,"#5C0808"),g.addColorStop(.5,"#8B1E1E"),g.addColorStop(1,"#5C0808"),t.fillStyle=g,t.beginPath(),t.roundRect(60,56,960,142,16),t.fill(),t.strokeStyle="#F59E0B",t.lineWidth=3,t.stroke(),t.fillStyle="#FEF08A",t.font="800 22px system-ui, -apple-system, sans-serif",t.textAlign="center",t.fillText("❖ PHIẾU LUẬN GIẢI LÁ SỐ XEM NGÀY TỐT ĐẠI SỰ ❖",1080/2,98),t.fillStyle="#FFFFFF",t.font='900 34px "Noto Serif", Georgia, serif',t.fillText(n.daiSuTitle.toUpperCase(),1080/2,144),t.fillStyle="#FDE68A",t.font='700 21px "Noto Serif", Georgia, serif',t.fillText(`Gia chủ: ${n.ownerLabel}`,1080/2,180),t.fillStyle="#FFF8E7",t.beginPath(),t.roundRect(68,224,944,190,16),t.fill(),t.strokeStyle="#D97706",t.lineWidth=2.5,t.stroke(),t.textAlign="left",t.fillStyle="#7F1D1D",t.font='900 30px "Noto Serif", Georgia, serif',t.fillText(`📅 Dương lịch: ${n.solarDateStr}`,96,276),t.fillStyle="#92400E",t.font='800 27px "Noto Serif", Georgia, serif',t.fillText(`🌕 Âm lịch: ${n.lunarDateStr}`,96,322),t.fillStyle="#3F2E21",t.font='700 23px "Noto Serif", Georgia, serif',t.fillText(`☯ Can Chi: ${n.canChiStr}`,96,364),t.fillText(`✦ Đạo ngày: ${n.hoangDaoStatus}`,96,398);const c=760,r=244,a=t.createLinearGradient(c,r,c,r+150);a.addColorStop(0,"#7F1D1D"),a.addColorStop(1,"#991B1B"),t.fillStyle=a,t.beginPath(),t.roundRect(c,r,225,150,16),t.fill(),t.strokeStyle="#FBBF24",t.lineWidth=3,t.stroke(),t.textAlign="center",t.fillStyle="#FEF08A",t.font='900 50px "Noto Serif", Georgia, serif',t.fillText(`${n.score}/100`,c+112,r+68),t.fillStyle="#FFFFFF",t.font="800 22px system-ui, -apple-system, sans-serif",t.fillText(n.verdict.toUpperCase(),c+112,r+108),t.fillStyle="#FDE68A",t.font="600 16px system-ui, -apple-system, sans-serif",t.fillText("Hiệp Kỷ Biện Phương Thư",c+112,r+134);let u=445;t.fillStyle="#FDF2D0",t.beginPath(),t.roundRect(68,u,944,260,14),t.fill(),t.strokeStyle="#B45309",t.lineWidth=2,t.stroke(),t.textAlign="left",t.fillStyle="#7F1D1D",t.font='800 25px "Noto Serif", Georgia, serif',t.fillText("❖ THÔNG SỐ TRẠCH NHẬT TRONG NGÀY:",94,u+42),t.fillStyle="#1C140D",t.font='600 23px "Noto Serif", Georgia, serif';const y=[`• Kiến Trừ Thập Nhị Trực: ${n.trucDetail}`,`• Nhị Thập Bát Tú: ${n.saoDetail}`,`• Giờ Hoàng Đạo Đẹp Nhất: ${n.goodHours}`,`• Hướng Cát Lợi Xuất Hành / Khởi Sự: ${n.directions}`];let T=u+86;for(const p of y){const l=b(t,p,890);for(const d of l.slice(0,2))t.fillText(d,96,T),T+=36}u=735,t.fillStyle="#FFFFFF",t.beginPath(),t.roundRect(68,u,944,650,14),t.fill(),t.strokeStyle="#D97706",t.lineWidth=2,t.stroke();let o=u+46;t.fillStyle="#15803D",t.font='800 25px "Noto Serif", Georgia, serif',t.fillText("✅ CÁT TINH & YẾU TỐ THUẬN LỢI:",94,o),o+=40,t.fillStyle="#1C140D",t.font='600 23px "Noto Serif", Georgia, serif';const f=n.reasons.length>0?n.reasons.slice(0,4):["Ngày lành hội tụ cát khí, thuận lợi tiến hành đại sự."];for(const p of f){const l=b(t,`✓ ${p}`,890);for(const d of l.slice(0,2))t.fillText(d,98,o),o+=35}o+=22,t.fillStyle="#B91C1C",t.font='800 25px "Noto Serif", Georgia, serif',t.fillText("⚠️ LƯU Ý & CÁCH HÓA GIẢI CHU ĐÁO:",94,o),o+=40,t.fillStyle="#291D12",t.font='600 23px "Noto Serif", Georgia, serif';const m=n.cautions.length>0?n.cautions.slice(0,3):["Chọn đúng khung Giờ Hoàng Đạo trong ngày để kích hoạt trọn vẹn vượng khí."];for(const p of m){const l=b(t,`• ${p}`,890);for(const d of l.slice(0,2))t.fillText(d,98,o),o+=35}M(t,1080,1445,"✦ Chọn ngày lành tháng tốt – Khởi sự hanh thông, Vạn sự đại cát ✦");const C=e.toDataURL("image/png");$(C,`Lá Số Xem Ngày: ${n.daiSuTitle}`)}const F=[{value:"auto",label:"Tín chủ con (Mặc định — Giữ nguyên danh hiệu đã ghi)",triggerLabel:"Tín chủ con (Mặc định theo Sổ Giỗ)",subLabel:"Xưng «Tín chủ con», giữ nguyên danh hiệu Hương linh đã nhập ở ô dưới",badge:"Mặc định",petitionerTitle:"Tín chủ con",maleHonorific:"",femaleHonorific:"",neutralHonorific:""},{value:"con-trai-gai",label:"Con đẻ đứng khấn (Cúng Cha đẻ / Mẹ đẻ)",triggerLabel:"Con đẻ đứng khấn (Cúng Cha / Mẹ đẻ)",subLabel:"Xưng «Hiếu tử / Con», kính thỉnh Hiển Khảo (Cha) • Hiển Tỷ (Mẹ)",badge:"Đời Con",petitionerTitle:"Hiếu tử (con) đứng lễ",maleHonorific:"Hiển Khảo",femaleHonorific:"Hiển Tỷ",neutralHonorific:"Hiển Khảo (Hiển Tỷ)"},{value:"con-dau",label:"Con dâu đứng khấn (Cúng Bố chồng / Mẹ chồng)",triggerLabel:"Con dâu đứng khấn (Cúng Bố / Mẹ chồng)",subLabel:"Xưng «Hiếu tức (con dâu)», kính thỉnh Hiển Khảo • Hiển Tỷ bên Nội",badge:"Bên Nội",petitionerTitle:"Hiếu tức (con dâu) đứng lễ",maleHonorific:"Hiển Khảo",femaleHonorific:"Hiển Tỷ",neutralHonorific:"Hiển Khảo (Hiển Tỷ)"},{value:"con-re",label:"Con rể đứng khấn (Cúng Bố vợ / Mẹ vợ)",triggerLabel:"Con rể đứng khấn (Cúng Bố / Mẹ vợ)",subLabel:"Xưng «Tử tế (con rể)», kính thỉnh Nhạc Phụ (Bố vợ) • Nhạc Mẫu (Mẹ vợ)",badge:"Bên Ngoại",petitionerTitle:"Tử tế (con rể) đứng lễ",maleHonorific:"Nhạc Phụ",femaleHonorific:"Nhạc Mẫu",neutralHonorific:"Nhạc Phụ (Nhạc Mẫu)",isMaternal:!0},{value:"chau-noi",label:"Cháu nội đứng khấn (Cúng Ông Nội / Bà Nội)",triggerLabel:"Cháu nội đứng khấn (Cúng Ông / Bà Nội)",subLabel:"Xưng «Nội tôn (cháu nội)», kính thỉnh Hiển Tổ Khảo (Ông Nội) • Hiển Tổ Tỷ (Bà Nội)",badge:"Bên Nội",petitionerTitle:"Nội tôn (cháu nội) đứng lễ",maleHonorific:"Hiển Tổ Khảo",femaleHonorific:"Hiển Tổ Tỷ",neutralHonorific:"Hiển Tổ Khảo (Hiển Tổ Tỷ)"},{value:"chau-ngoai",label:"Cháu ngoại đứng khấn (Cúng Ông Ngoại / Bà Ngoại)",triggerLabel:"Cháu ngoại đứng khấn (Cúng Ông / Bà Ngoại)",subLabel:"Xưng «Ngoại tôn (cháu ngoại)», kính thỉnh Hiển Ngoại Tổ Khảo • Hiển Ngoại Tổ Tỷ",badge:"Bên Ngoại",petitionerTitle:"Ngoại tôn (cháu ngoại) đứng lễ",maleHonorific:"Hiển Ngoại Tổ Khảo",femaleHonorific:"Hiển Ngoại Tổ Tỷ",neutralHonorific:"Hiển Ngoại Tổ Khảo (Hiển Ngoại Tổ Tỷ)",isMaternal:!0},{value:"chat-noi",label:"Chắt nội đứng khấn (Cúng Cụ Ông Nội / Cụ Bà Nội)",triggerLabel:"Chắt nội đứng khấn (Cúng Cụ Nội)",subLabel:"Xưng «Tằng tôn (chắt nội)», kính thỉnh Hiển Tằng Tổ Khảo • Hiển Tằng Tổ Tỷ",badge:"Bên Nội",petitionerTitle:"Tằng tôn (chắt nội) đứng lễ",maleHonorific:"Hiển Tằng Tổ Khảo",femaleHonorific:"Hiển Tằng Tổ Tỷ",neutralHonorific:"Hiển Tằng Tổ Khảo (Hiển Tằng Tổ Tỷ)"},{value:"chat-ngoai",label:"Chắt ngoại đứng khấn (Cúng Cụ Ông Ngoại / Cụ Bà Ngoại)",triggerLabel:"Chắt ngoại đứng khấn (Cúng Cụ Ngoại)",subLabel:"Xưng «Ngoại tằng tôn (chắt ngoại)», kính thỉnh Hiển Ngoại Tằng Tổ Khảo • Hiển Ngoại Tằng Tổ Tỷ",badge:"Bên Ngoại",petitionerTitle:"Ngoại tằng tôn (chắt ngoại) đứng lễ",maleHonorific:"Hiển Ngoại Tằng Tổ Khảo",femaleHonorific:"Hiển Ngoại Tằng Tổ Tỷ",neutralHonorific:"Hiển Ngoại Tằng Tổ Khảo (Hiển Ngoại Tằng Tổ Tỷ)",isMaternal:!0},{value:"vo-chong",label:"Vợ cúng Chồng / Chồng cúng Vợ",triggerLabel:"Vợ / Chồng đứng khấn",subLabel:"Xưng «Tín chủ (hiền thê / phu quân)», kính thỉnh Hương linh Phu quân / Hiền thê",badge:"Phu Thê",petitionerTitle:"Tín chủ (vợ / chồng) đứng lễ",maleHonorific:"Hiển Phu Quân",femaleHonorific:"Hiển Hiền Thê",neutralHonorific:"Hương linh Phối ngẫu"},{value:"em-chau-ho",label:"Em / Cháu đứng khấn (Cúng Bác, Chú, Cô, Cậu, Dì, Anh, Chị)",triggerLabel:"Em / Cháu trong họ đứng khấn",subLabel:"Xưng «Tín chủ (em / cháu trong gia quyến)», kính thỉnh Hương linh Bậc trên",badge:"Họ Hàng",petitionerTitle:"Tín chủ (em / cháu trong gia quyến) đứng lễ",maleHonorific:"",femaleHonorific:"",neutralHonorific:""},{value:"truong-toc",label:"Trưởng họ / Đại diện con cháu (Cúng Thủy Tổ & Tiên Tổ)",triggerLabel:"Trưởng họ / Đại diện con cháu đứng khấn",subLabel:"Xưng «Trưởng tộc / Hậu duệ đại diện con cháu», kính thỉnh Thủy Tổ & Liệt vị Tiên tổ",badge:"Gia Tộc",petitionerTitle:"Trưởng tộc / Hậu duệ đại diện con cháu đứng lễ",maleHonorific:"Thủy Tổ Đại Tôn",femaleHonorific:"Tiên Tổ Tỷ",neutralHonorific:"Thủy Tổ & Liệt Vị Tiên Tổ"}],S=/^(Hiển\s+Ngoại\s+Tằng\s+Tổ\s+(?:Khảo|Tỷ)(?:\s*\([^)]*\))?|Hiển\s+Tằng\s+Tổ\s+(?:Khảo|Tỷ)(?:\s*\([^)]*\))?|Hiển\s+Ngoại\s+Tổ\s+(?:Khảo|Tỷ)(?:\s*\([^)]*\))?|Hiển\s+Tổ\s+(?:Khảo|Tỷ)(?:\s*\([^)]*\))?|Hiển\s+(?:Khảo|Tỷ)(?:\s*\([^)]*\))?|Nhạc\s+(?:Phụ|Mẫu)(?:\s*\([^)]*\))?|Hiển\s+(?:Phu\s+Quân|Hiền\s+Thê)|Hương\s+linh\s+Phối\s+ngẫu|Thủy\s+Tổ\s+&\s+Liệt\s+Vị\s+Tiên\s+Tổ|Thủy\s+Tổ\s+Đại\s+Tôn|Tiên\s+Tổ\s+Tỷ)\s*/i;function x(n){return F.find(h=>h.value===n)||F[0]}function V(n=""){const h=n.trim().toLowerCase();return h?h.includes("hiển ngoại tằng tổ")||h.includes("cụ ông ngoại")||h.includes("cụ bà ngoại")||h.includes("cụ ngoại")?"chat-ngoai":h.includes("hiển tằng tổ")||h.includes("cụ ông nội")||h.includes("cụ bà nội")?"chat-noi":h.includes("hiển ngoại tổ")||h.includes("ông ngoại")||h.includes("bà ngoại")?"chau-ngoai":h.includes("hiển tổ khảo")||h.includes("hiển tổ tỷ")||h.includes("ông nội")||h.includes("bà nội")?"chau-noi":h.includes("nhạc phụ")||h.includes("nhạc mẫu")||h.includes("bố vợ")||h.includes("mẹ vợ")?"con-re":h.includes("hiển khảo")||h.includes("hiển tỷ")||h.includes("thân phụ")||h.includes("thân mẫu")?"con-trai-gai":h.includes("thủy tổ")||h.includes("đại tôn")?"truong-toc":"auto":"auto"}function v(n,h){const i=n.trim(),e=x(h);if(h==="auto"||!e.maleHonorific&&!e.femaleHonorific)return n;const t=/(\bCụ\s*Bà\b|\bBà\b|\bThị\b|\bTỷ\b|\bMẫu\b|\bNữ\b|\bCô\b|\bDì\b|\bHiền\s*Thê\b)/i.test(i),g=!t&&/(\bCụ\s*Ông\b|\bÔng\b|\bKhảo\b|\bPhụ\b|\bNam\b|\bChú\b|\bCậu\b|\bPhu\s*Quân\b)/i.test(i),c=i.replace(S,"").trim(),r=t?e.femaleHonorific:g?e.maleHonorific:e.neutralHonorific;return c?`${r} ${c}`:`${r} `}function k(n){return n==="trung"?"- Kính lạy Ngài Bản xứ Thần linh Thổ địa, Táo Quân, Long Mạch cùng chư vị Tiền Chủ – Hậu Chủ nội ngoại cai quản tại khu đất này.":n==="nam"?"- Kính lạy Ngài Bản cảnh Thành Hoàng, Thổ Địa Phước Đức Chính Thần, Ngũ Phương Năm Ông, Tiền Chủ – Hậu Chủ cai quản trong xứ này.":"- Kính lạy Ngài Bản cảnh Thành Hoàng Chư vị Đại Vương, Ngài Bản xứ Thần linh Thổ địa, Ngài Định phúc Táo quân, các Ngài Thần linh cai quản trong khu vực này."}const K=[{id:"khan-dong-tho",daiSuMatch:"lam-nha",title:"Văn Khấn Lễ Động Thổ (Khởi Công Làm Nhà)",subtitle:"Dùng khi đào móng, khởi công xây dựng hoặc sửa chữa nhà cửa lớn",categoryBadge:"Xây Dựng & Động Thổ",bowRule:"Khấn trước bàn lễ ngoài trời: Thắp hương xong vái 3 vái, đọc bài khấn, sau đó lạy 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm (số lẻ)",offeringsByRegion:{bac:["1 con gà trống tơ luộc nguyên con ngậm bông hồng đỏ + 1 đĩa xôi gấc lớn","1 bát gạo, 1 bát muối trắng, 3 chén nước, 3 chén rượu, 5 lá trầu + 5 quả cau","Mâm ngũ quả (Chuối xanh, bưởi/phật thủ, hồng, quýt), 9 bông hồng đỏ, tiền vàng ngũ phương"],trung:["1 con gà trống luộc chéo cánh, xôi trắng hoặc xôi gấc, 1 tô cháo trắng, đĩa muối – gạo","Trầu cau têm cánh phượng, rượu trắng, trà khô, hoa cúc vàng tươi","Giấy tiền vàng bạc dâng Ngài Thổ Công và chư vị Tiền Chủ – Hậu Chủ"],nam:["Bộ Tam Sên (1 miếng thịt ba rọi luộc, 3 con tôm/cua luộc, 3 trứng vịt luộc) + Gà luộc hoặc Heo quay","Mâm ngũ quả (Mãng cầu, Dừa, Đu đủ, Xoài, Sung), nhang đèn, 3 hũ Gạo – Muối – Nước","Giấy tiền vàng bạc, trầu cau, rượu trà đặt trang nghiêm tại tâm khu đất"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=n.borrowedPersonBirthYear?s(n.borrowedPersonBirthYear):null,e=n.isBorrowingAge&&n.borrowedPersonName?`Tín chủ đứng lễ đại diện (Mượn tuổi) là: ${n.borrowedPersonName}, sinh năm ${n.borrowedPersonBirthYear} (${i==null?void 0:i.full} – mệnh ${i==null?void 0:i.napAm.name}), thay mặt làm lễ khởi công cho gia chủ là ${n.ownerName} (sinh năm ${n.ownerBirthYear} – ${h.full}).`:`Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full} – mệnh ${h.napAm.name}).`;return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
- Con kính lạy Quan Đương niên Hành khiển, Thái Tuế chí đức Tôn thần năm ${n.lunar.yearCanChi}.
${k(n.mien)}

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month}${n.lunar.leap?" (Nhuận)":""} năm ${n.lunar.yearCanChi} (tức ngày ${n.solarDateStr} Dương lịch), nhằm ngày ${n.lunar.dayCanChi}, tháng ${n.lunar.monthCanChi}, tiết ${n.lunar.tietKhi.name}.

${e}
Hiện ngụ tại địa chỉ: ${n.address||"................................................................"}

Hôm nay ngày lành tháng tốt, tín chủ con thành tâm sắm sửa hương hoa lễ vật, kim ngân trà quả, thắp nén tâm hương dâng lên trước án. Tín chủ con khởi tạo xây dựng ngôi nhà tại địa chỉ trên để làm nơi cư ngụ cho gia đình con cháu.

Cúi xin các Ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, độ cho chúng con được vạn sự tốt lành, công việc xây dựng hanh thông, thợ thuyền bình an vô sự, nhật nhật cát tường, âm phù dương trợ, sở cầu tất ứng, sở nguyện tòng tâm.

Tín chủ con lại xin phổ cáo với các vị Tiền chủ, Hậu chủ và các vị Hương linh phảng phất quanh khu đất này, xin mời các vị tới thụ hưởng lễ vật, phù trì cho tín chủ cùng toàn gia an khang thịnh vượng.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-cat-noc",daiSuMatch:"cat-noc",title:"Văn Khấn Lễ Cất Nóc / Đổ Mái (Lễ Thượng Lương)",subtitle:"Dùng khi gác đòn dông, đổ bê tông mái nhà hoặc lợp mái theo Thọ Mai Gia Lễ",categoryBadge:"Cất Nóc & Thượng Lương",bowRule:"Đặt mâm lễ tại tầng cao nhất hoặc giữa nhà, quay về hướng tốt. Khấn xong lạy 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm",offeringsByRegion:{bac:["Gà trống luộc nguyên con, đĩa xôi gấc đỏ, 1 tấm vải đỏ (để bọc thanh sắt/đòn dông trên nóc)","Mâm ngũ quả, 1 bát gạo, 1 bát muối, 3 chén rượu, 3 chén trà, trầu cau, vàng mã Thượng lương"],trung:["Mâm lễ Thượng Lương: Gà trống luộc, xôi, chè, tấm lụa điều viết chữ cát tường buộc lên đòn dông","Hương hoa, trầu cau, rượu trà và lễ vật kính cáo Thổ Công cùng Tiền Chủ – Hậu Chủ"],nam:["Gà luộc hoặc heo quay, xôi gấc, chè trôi nước, bộ Tam Sên, mâm ngũ quả Cầu – Dừa – Đủ – Xoài – Sung","1 tấm vải đỏ cài đồng tiền may mắn trên đà mái, hương đăng trà quả đầy đủ"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=n.borrowedPersonBirthYear?s(n.borrowedPersonBirthYear):null,e=n.isBorrowingAge&&n.borrowedPersonName?`Tín chủ đứng lễ Thượng lương (Mượn tuổi) là: ${n.borrowedPersonName}, sinh năm ${n.borrowedPersonBirthYear} (${i==null?void 0:i.full}), đại diện cho gia chủ ${n.ownerName} (tuổi ${h.full}).`:`Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full} – mệnh ${h.napAm.name}).`;return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
- Con kính lạy Quan Đương niên Hành khiển năm ${n.lunar.yearCanChi}.
${k(n.mien)}

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), ngày ${n.lunar.dayCanChi}, tiết ${n.lunar.tietKhi.name}.

${e}
Tiến hành thi công ngôi nhà tại địa chỉ: ${n.address||"................................................................"}

Nay công trình đã xây dựng đến phần tường vách, nhân ngày Hoàng đạo cát nhật, tín chủ con thành tâm sắm sửa lễ vật dâng lên trước án, xin phép cử hành nghi lễ Thượng Lương (Cất nóc / Đổ mái) cho ngôi nhà.

Cúi xin chư vị Tôn thần giáng lâm chứng giám, gia hộ cho phần mái nhà kiên cố vững bền, che mưa chắn nắng, tụ khí tàng phong; độ trì cho gia đình chúng con sau này vào ở được bình an khang thái, tài lộc dồi dào, con cháu hiếu thảo hiển vinh.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-nhap-trach",daiSuMatch:"nhap-trach",title:"Văn Khấn Lễ Nhập Trạch (Dọn Về Nhà Mới)",subtitle:"Báo cáo Thần linh Thổ địa & rước Gia tiên an vị tại ngôi nhà mới",categoryBadge:"Nhập Trạch & An Vị",bowRule:"Gia chủ tự tay mang bát hương vào nhà, nhóm bếp đun nước, bật sáng đèn rồi khấn Thần linh trước, Gia tiên sau (4 lạy 3 vái).",incenseCount:"Thắp 3 hoặc 5 nén hương trầm thơm",offeringsByRegion:{bac:["Mâm lễ Thần linh & Gia tiên: Gà luộc ngậm hoa hồng, xôi gấc, giò lụa, canh măng/miến, mâm ngũ quả","Bếp ga/bếp từ hoặc bếp than hồng đun ấm nước mới, 3 hũ Gạo – Muối – Nước, trầu cau, rượu trà"],trung:["Mâm cỗ mặn tươm tất dâng Gia tiên & Thổ Công, hoa tươi, quả ngọt, trầu cau têm cánh phượng","Lễ vật kính cáo Tiền Chủ – Hậu Chủ, bếp lửa ấm, 3 hũ Gạo – Muối – Nước đặt tại gian bếp"],nam:["Mâm ngũ quả Cầu – Dừa – Đủ – Xoài – Sung, heo quay hoặc gà luộc, bộ Tam Sên, xôi chè","1 cặp mía nguyên vỏ còn lá xanh dựng bên bàn thờ, bếp lửa đun nước pha trà, 3 hũ Gạo – Muối – Nước"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
${k(n.mien)}
- Con kính lạy Tổ tiên nội ngoại, Hiển khảo, Hiển tỷ, chư vị Hương linh gia tộc.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full} – mệnh ${h.napAm.name}).
Cùng toàn thể gia quyến dọn về ngôi nhà mới tại địa chỉ: ${n.address||"................................................................"}

Nay ngôi nhà mới đã hoàn thiện viên mãn, chọn được ngày lành tháng tốt, giờ Hoàng đạo đại cát, chúng con thành tâm sắm sửa hương hoa trà quả, thắp nén tâm hương kính cẩn trình cáo Chư vị Tôn thần cùng Gia tiên nội ngoại.

Cúi xin Chư vị Tôn thần cho phép gia đình chúng con được nhập trạch, an vị bát hương thờ phụng Thần linh và Tổ tiên tại ngôi nhà mới này. Cầu xin các Ngài cùng Gia tiên rủ lòng thương xót, phù hộ độ trì cho toàn gia chúng con sức khỏe dồi dào, gia đạo thuận hòa, làm ăn phát đạt, bốn mùa không hạn ách, tám tiết đón bình an.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-cuoi-hoi",daiSuMatch:"cuoi-hoi",title:"Văn Khấn Lễ Gia Tiên & Tơ Hồng Ngày Cưới Hỏi",subtitle:"Chuẩn «Thọ Mai Gia Lễ» khi làm lễ Ăn hỏi, Xin dâu, Rước dâu kính cáo Tổ tiên hai họ",categoryBadge:"Hôn Lễ & Gia Tiên",bowRule:"Trưởng tộc hoặc cha mẹ thắp hương khấn trước, sau đó Cô dâu & Chú rể bước lên lễ Gia tiên 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương + Thắp đôi nến Tơ Hồng / Đèn cầy Long Phụng",offeringsByRegion:{bac:["Mâm cỗ mặn truyền thống (gà luộc lá chanh, xôi gấc in chữ Hỷ, giò chả, nem rán), trầu cau cánh phượng","Sính lễ từ các tráp ăn hỏi (bánh cốm, bánh phu thê, chè, rượu, hạt sen) dâng lên bàn thờ Gia tiên"],trung:["Mâm lễ Gia tiên trang trọng, trầu cau, bánh phu thê/bánh ít, rượu lễ và Đôi Nến Tơ Hồng thắp sáng","Khay trầu, muối, gừng chuẩn bị cho nghi thức Giao Bôi Hợp Cẩn theo Thọ Mai Gia Lễ"],nam:["Cặp Đèn Cầy Long Phụng lớn (để làm Lễ Lên Đèn / Thượng Đăng), mâm trầu cau, bánh phu thê, trà rượu","Mâm ngũ quả tươi tắn, gà luộc hoặc heo quay dâng cúng ông bà tổ tiên chứng giám"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=n.spouseBirthYear?s(n.spouseBirthYear):s(n.ownerBirthYear+2);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần, Ngài Bản gia Đông Trù Tư Mệnh Táo Phủ Thần Quân.
- Con kính lạy Nguyệt Lão Tiên Ông (Ông Tơ Bà Nguyệt) chư vị Tôn thần se duyên kết tóc.
- Con kính lạy liệt vị Tổ khảo, Tổ tỷ, Bá thúc huynh đệ, Cô di tỷ muội, chư vị Hương linh Gia tiên nội ngoại.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày lành tháng tốt (${n.lunar.dayCanChi}).

Tại gia đình chúng con ở địa chỉ: ${n.address||"................................................................"}
Chúng con thành tâm sửa biện hương hoa lễ phẩm, trầu cau trà quả, thắp sáng đôi đăng dâng lên trước bàn thờ Gia tiên, kính cẩn trình bạch:

Nay nhân duyên hội đủ, hai bên gia đình thuận tình tác hợp cho hai cháu:
- Chú rể: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full})
- Cô dâu: ${n.spouseOrPartnerName||"................................"}, sinh năm ${n.spouseBirthYear||n.ownerBirthYear+2} (${i.full})

Cúi xin Chư vị Tôn thần, Ông Tơ Bà Nguyệt cùng Liệt vị Gia tiên nội ngoại chứng giám lòng thành, thụ hưởng lễ vật, chúc phúc và che chở cho hai cháu kết duyên trăm năm hạnh phúc, sắc cầm hòa hợp, tương kính như tân, sớm sinh quý tử, con cháu thảo hiền, làm rạng rỡ tông đường hai họ.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-khai-truong",daiSuMatch:"khai-truong",title:"Văn Khấn Lễ Khai Trương Cửa Hàng / Mở Hàng Đầu Năm",subtitle:"Cầu Thần Tài – Thổ Địa hộ trì buôn may bán đắt, vạn sự hanh thông",categoryBadge:"Khai Trương & Cầu Tài",bowRule:"Đặt bàn lễ trước cửa chính cửa hàng/công ty quay ra hướng tốt. Khấn xong lạy 4 lạy 3 vái, đón người hợp tuổi mở hàng đầu tiên.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm",offeringsByRegion:{bac:["Gà luộc nguyên con hoặc đầu heo luộc, xôi gấc, mâm ngũ quả, hoa đồng tiền hoặc hoa cúc vàng","3 chén nước, 3 chén rượu, gạo muối, trầu cau, bộ vàng mã khai trương"],trung:["Gà trống luộc, xôi, chè, hoa cúc vàng, trầu cau, rượu trà dâng Thổ Địa – Tài Thần và Tiền Chủ","Mâm quả tươi đầy đặn, giấy tiền vàng bạc khai trương hồng phát"],nam:["Heo quay (hoặc gà luộc), bộ Tam Sên, xôi chè trôi nước (cầu việc kinh doanh trôi chảy)","Mâm ngũ quả Cầu – Dừa – Đủ – Xoài – Sung, hoa đồng tiền/cát tường, nhang đèn rực rỡ"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Quan Đương niên Hành khiển Thái Tuế chí đức Tôn thần năm ${n.lunar.yearCanChi}.
- Con kính lạy Ngài Bản cảnh Thành Hoàng, Ngài Bản xứ Thổ Địa, Ngài Thần Tài vị tiền, Ngũ Phương Ngũ Thổ Long Mạch Tài Thần.
${k(n.mien)}

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full} – mệnh ${h.napAm.name}).
Hiện kinh doanh / mở cửa hàng tại địa chỉ: ${n.address||"................................................................"}

Hôm nay chọn được ngày Hoàng đạo đại cát, tín chủ con thành tâm sắm sửa lễ vật hương hoa, kim ngân trà quả dâng lên trước án, kính xin làm lễ Khai Trương mở hàng.

Cúi xin Chư vị Tôn thần, Ngài Thần Tài – Thổ Địa giáng lâm chứng giám, phù hộ cho công việc kinh doanh của chúng con được thuận buồm xuôi gió, khách xa tìm đến, khách gần mến thương, tài lộc hanh thông, buôn may bán đắt, nhân sự đồng lòng, bốn mùa thịnh vượng.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-ram-mung-1",daiSuMatch:"te-le",title:"Văn Khấn Ngày Rằm & Mùng Một Hàng Tháng (Lễ Sóc Vọng)",subtitle:"Dâng hương Thần linh & Gia tiên vào ngày Mùng 1 và Rằm (15 ÂL) tại gia đình",categoryBadge:"Sóc Vọng Hàng Tháng",bowRule:"Theo Thọ Mai Gia Lễ: Cúng Phật 3 lạy; Cúng Thần linh & Gia tiên 4 lạy 3 vái.",incenseCount:"Thắp 3 nén hương (Tâm hương – Giới hương – Định hương)",offeringsByRegion:{bac:["Hương trầm, hoa tươi (hoa cúc, hoa huệ, hoa sen), trầu cau, nước sạch, mâm ngũ quả theo mùa, xôi chè"],trung:["Hương trầm Huế, hoa cúc/hoa sen tươi, trầu cau, nước thanh tịnh, bánh trái thanh khiết dâng Gia tiên"],nam:["Hương thơm, hoa tươi (cúc, vạn thọ, huệ), trái cây tươi ngon (mãng cầu, dừa, xoài...), nước trà trong"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản gia Thổ Địa Long Mạch Tôn Thần, Ngũ Phương Ngũ Thổ Phúc Đức Chính Thần.
- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Bá Thúc Huynh Đệ, Cô Di Tỷ Muội, chư vị Hương linh Gia tiên nội ngoại.

Hôm nay là ${n.lunar.day===15?`Ngày Rằm (15) tháng ${n.lunar.month}`:n.lunar.day===1?`Ngày Mùng Một đầu tháng ${n.lunar.month}`:`Ngày ${n.lunar.day} tháng ${n.lunar.month}`} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn gia quyến ngụ tại: ${n.address||"................................................................"}

Nhân ngày cát nhật Sóc Vọng, tín chủ con thành tâm sửa biện hương hoa, trà quả, phẩm vật thanh khiết dâng lên trước án.

Cúi xin Chư vị Tôn thần cùng Liệt vị Gia tiên nội ngoại thương xót con cháu, giáng lâm linh sàng, chứng giám lòng thành, thụ hưởng lễ vật; phù hộ độ trì cho toàn gia chúng con thân tâm an lạc, sức khỏe dồi dào, công việc hanh thông, gia đạo hòa thuận, vạn sự cát tường.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-giao-thua-tet",title:"Văn Khấn Lễ Ông Công Ông Táo & Tân Niên Tết Cổ Truyền",subtitle:"Dùng trong dịp 23 tháng Chạp, Giao Thừa và Mùng 1 Tết Nguyên Đán",categoryBadge:"Tết Cổ Truyền Việt Nam",bowRule:"Khấn trang nghiêm trước bàn thờ Thần linh và Gia tiên, lạy 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm ngày Tết",offeringsByRegion:{bac:["Bánh chưng xanh, gà trống luộc ngậm hoa hồng, giò lụa, xôi gấc, mâm ngũ quả, cành đào/quất, cá chép (ngày 23/12)"],trung:["Bánh tét, gà luộc, nem chả, mứt gừng, hoa mai/hoa cúc, lễ vật tiễn Táo Quân và đón Ông Bà ngày Tết"],nam:["Bánh tét, thịt kho hột vịt, khổ qua dồn thịt, mâm ngũ quả Cầu – Dừa – Đủ – Xoài – Sung, cành mai vàng"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Bản Gia Thổ Địa Long Mạch Tôn Thần.
- Con kính lạy Liệt vị Gia tiên tiền tổ nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}).

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến ngụ tại: ${n.address||"................................................................"}

Nhân dịp Xuân sang Tết đến, khép lại năm cũ đón mừng vận mới, gia đình chúng con thành tâm sắm sửa hương hoa phẩm vật, bánh chưng trà quả dâng lên trước án.

Cúi xin Chư vị Tôn thần cùng Tổ tiên nội ngoại chứng giám lòng thành, phù hộ cho gia đình chúng con bước sang năm mới Phúc – Lộc – Thọ vẹn toàn, người người khỏe mạnh, trẻ nhỏ chăm ngoan, người lớn tuổi trường thọ an khang, vạn sự như ý.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-cung-gio",daiSuMatch:"te-le",title:"Văn Khấn Lễ Cúng Giỗ Gia Tiên (Cát Kỵ Thường Niên)",subtitle:"Dùng trong ngày Giỗ Thường (Cát Kỵ), Giỗ Tổ Gia Tộc theo chuẩn Thọ Mai Gia Lễ",categoryBadge:"Cúng Giỗ Gia Tiên",bowRule:"Theo Thọ Mai Gia Lễ: Thắp hương xong vái 3 vái, đọc bài khấn Cát Kỵ, sau đó con cháu lần lượt lễ 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm thơm thanh tịnh",offeringsByRegion:{bac:["Mâm cỗ mặn truyền thống (Gà luộc lá chanh, xôi gấc/xôi đỗ, giò lụa, nem rán, canh măng/bóng bì)","Hương trầm, hoa cúc vàng/hoa sen, trầu cau, rượu trắng, trà sen, mâm ngũ quả, vàng mã dâng Gia tiên"],trung:["Mâm cỗ Cát Kỵ cố đô (Gà luộc, thịt heo, nem chả, bánh ít/bánh in, chè hạt sen, xôi trắng)","Hương trầm Huế, hoa tươi, trầu cau têm cánh phượng, rượu lễ, trà thơm dâng trước án thờ"],nam:["Mâm cơm giỗ truyền thống Nam Bộ (Thịt kho hột vịt, canh khổ qua, gà luộc/heo quay, bánh tét, xôi chè)","Trái cây ngũ quả tươi ngon, hoa cúc/huệ, nhang đèn, trà rượu dâng Cửu Huyền Thất Tổ"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=x(n.worshipperRole),e=(n.spouseOrPartnerName||"").trim()?n.worshipperRole&&n.worshipperRole!=="auto"?v(n.spouseOrPartnerName||"",n.worshipperRole).trim():(n.spouseOrPartnerName||"").trim():i.neutralHonorific||"",t=e?`Chính ngày Cát Kỵ của Hương linh: ${e}`:"Chính ngày Cát Kỵ (Ngày Giỗ thường niên) của Tiên linh Gia tộc";return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản gia Thổ Địa Long Mạch Tôn Thần.
${i.isMaternal?"- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Ngoại Tổ Khảo, Ngoại Tổ Tỷ, Hiển Khảo, Hiển Tỷ cùng chư vị Hương linh Gia tiên nội ngoại hai bên.":"- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Hiển Khảo, Hiển Tỷ, Bá Thúc Huynh Đệ, Cô Di Tỷ Muội cùng chư vị Hương linh Gia tiên nội ngoại."}

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (tức ngày ${n.solarDateStr} Dương lịch), nhằm ngày ${n.lunar.dayCanChi}.
${t}.

${i.petitionerTitle} là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể con cháu nội ngoại quy tụ tại địa chỉ: ${n.address||"................................................................"}

Nhân ngày Chánh Kỵ năm nay, con cháu chúng con nhớ ơn đức cù lao sinh thành dưỡng dục, cây có cội nước có nguồn, thành tâm sắm sửa hương hoa lễ vật, mâm cỗ trà quả, thắp nén tâm hương kính dâng trước linh sàng.

Chúng con kính mời Hương linh ${e||"Tiên tổ chính kỵ hôm nay"}, cùng liệt vị Tổ tiên Cửu Huyền Thất Tổ nội ngoại đồng lai hiến hưởng. Cúi xin Tổ tiên chứng giám lòng hiếu thảo của con cháu, phù hộ độ trì cho toàn gia quyến luôn được bình an mạnh khỏe, gia đạo hòa thuận, con cháu hiếu thảo hiển vinh, vạn sự cát tường.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-tien-thuong",daiSuMatch:"te-le",title:"Văn Khấn Lễ Tiên Thường (Cáo Giỗ Trước 1 Ngày)",subtitle:"Dùng vào chiều/tối trước ngày Chánh Kỵ để cáo Thổ Thần và rước Hương linh Tổ tiên về ngự",categoryBadge:"Lễ Tiên Thường (Cáo Giỗ)",bowRule:"Theo Thọ Mai Gia Lễ: Thắp 3 nén hương, khấn Thổ Công trước rồi rước Tiên linh về, lễ 4 lạy 3 vái.",incenseCount:"Thắp 3 nén hương trầm thanh tịnh",offeringsByRegion:{bac:["Trầu cau, hương hoa tươi, chén nước thanh tịnh, đĩa quả tươi, mâm cơm chay hoặc mặn giản dị dâng cáo giỗ","Lễ vật dâng Bản gia Thổ Công Táo Quân xin phép đón rước Hương linh Gia tiên về dự lễ Cát Kỵ"],trung:["Hương trầm Huế, hoa cúc tươi, trầu cau têm cánh phượng, trà thơm, rượu trắng, mâm lễ Tiên Thường trang nghiêm","Dâng lễ cáo Thần linh Bản xứ và nghinh rước Tiên linh Cửu Huyền Thất Tổ"],nam:["Trái cây tươi, hoa cúc/huệ, nhang đèn, trà rượu, mâm cơm Tiên Thường (cúng chiều hôm trước ngày giỗ)","Kính cáo Thổ Địa Táo Quân và rước Ông Bà Tổ Tiên về sum họp cùng con cháu"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=x(n.worshipperRole),e=(n.spouseOrPartnerName||"").trim()?n.worshipperRole&&n.worshipperRole!=="auto"?v(n.spouseOrPartnerName||"",n.worshipperRole).trim():(n.spouseOrPartnerName||"").trim():i.neutralHonorific||"",t=e?`Ngày mai là Chánh Kỵ của Hương linh: ${e}`:"Ngày mai là ngày Chánh Kỵ (Giỗ thường niên) của Tiên linh Gia tộc";return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản gia Thổ Địa Long Mạch Tôn Thần, Ngũ Phương Ngũ Thổ Phúc Đức Chính Thần.
${i.isMaternal?"- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Ngoại Tổ Khảo, Ngoại Tổ Tỷ, Hiển Khảo, Hiển Tỷ cùng chư vị Hương linh Gia tiên nội ngoại hai bên.":"- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Hiển Khảo, Hiển Tỷ cùng chư vị Hương linh Gia tiên nội ngoại."}

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (tức ngày ${n.solarDateStr} Dương lịch), nhằm ngày ${n.lunar.dayCanChi} – Ngày Tiên Thường.
${t}.

${i.petitionerTitle} là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể con cháu nội ngoại ngụ tại: ${n.address||"................................................................"}

Theo nghi lễ cổ truyền Thọ Mai Gia Lễ, trước ngày Chánh Kỵ chúng con thiết lập lễ Tiên Thường, thành tâm sửa biện hương hoa trà quả, trầu rượu phẩm vật kính dâng trước án.

Trước hết, chúng con kính cáo Chư vị Tôn Thần Bản Gia, cúi xin các Ngài mở lượng hải hà, cho phép các cụ Tổ tiên và Hương linh ${e||"Tiên tổ chính kỵ"} được về tại gia đường hưởng lễ.

Sau đó, chúng con thành tâm kính thỉnh Hương linh ${e||"Tiên tổ chính kỵ"}, cùng liệt vị Tổ tiên Cửu Huyền Thất Tổ nội ngoại quang lâm linh sàng, chứng giám lòng hiếu thảo của con cháu, thụ hưởng lễ Tiên Thường và ngự tại gia đường để ngày mai chứng dự lễ Chánh Kỵ, phù hộ độ trì cho toàn gia quyến an khang thịnh vượng, vạn sự cát tường.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-mua-xe",daiSuMatch:"mua-xe",title:"Văn Khấn Lễ Cúng Xe Mới (Cầu Thượng Lộ Bình An)",subtitle:"Dùng khi mới mua ô tô, xe máy hoặc cúng xe định kỳ cầu vạn dặm bình an, làm ăn thuận lợi",categoryBadge:"Cúng Xe Mới • Bình An",bowRule:"Đặt mâm lễ trước đầu xe (hướng ra ngoài hoặc hướng hợp mệnh), thắp 3 nén hương, vái 3 vái trang nghiêm.",incenseCount:"Thắp 3 nén hương thơm trước đầu xe",offeringsByRegion:{bac:["Đĩa hoa tươi (hoa cúc vàng hoặc đồng tiền), mâm trái cây tươi 5 loại, trầu cau, 3 chén rượu, 3 chén trà, 1 cốc nước lọc","Đĩa xôi gấc hoặc gà luộc / heo quay nhỏ, đĩa gạo muối trắng, 1 tập giấy tiền vàng lễ tạ Thần linh hộ trì đường sá"],trung:["Bình bông cúc vàng, đĩa ngũ quả tươi, hương trầm, đèn cầy, 3 ly trà, 3 ly rượu trắng, đĩa muối gạo","Gà trống luộc hoặc thịt heo quay, xôi đậu, bánh kẹo dâng Thần linh Bản cảnh & Chư vị hộ độ hành trình"],nam:["Bình bông đồng tiền hoặc bông cúc, mâm trái cây ngũ quả, nhang thơm, cặp đèn cầy đỏ, trà, rượu, nước sạch, gạo muối","Heo quay hoặc gà luộc nguyên con, xôi gấc, bánh phát tài (cúng xe kinh doanh thường rải gạo muối sau khi tàn nhang)"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 vái)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ Chư Vị Tôn Thần.
- Con kính lạy Ngài Bản Cảnh Thành Hoàng, Ngài Bản Xứ Thổ Địa, Ngài Bản Gia Táo Quân, Ngũ Phương Ngũ Lộ Long Mạch Tài Thần cùng Chư vị Tôn thần cai quản khu vực và các cung đường.
- Con kính lạy Cửu Huyền Thất Tổ, Liệt vị Gia tiên nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Hiện ngụ tại: ${n.address||"................................................................"}

Hôm nay ngày lành tháng tốt, gia đình tín chủ con vừa sắm sửa được chiếc xe mới để phục vụ việc đi lại và công việc làm ăn sinh nhai. Chúng con thành tâm sửa biện hương hoa trà quả, lễ vật thanh tịnh bày trước đầu xe, kính dâng lên Chư vị Tôn thần cùng Gia tiên tiền tổ.

Cúi xin Chư vị Tôn thần và Gia tiên chứng giám lòng thành, gia ân che chở cho tín chủ con cùng mọi người ngồi trên chiếc xe này luôn được thượng lộ bình an, tay lái vững vàng, đi đến nơi về đến chốn; xuất hành gặp quý nhân, công việc hanh thông, tài lộc hanh vượng, tránh xa mọi điều rủi ro va chạm trên vạn dặm hành trình.

Tín chủ con lễ bạc tâm thành, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 vái)`}},{id:"khan-ta-dat-mua-nha",title:"Văn Khấn Lễ Mua Đất, Nhận Nhà Đất Mới & Tạ Thổ Thần",subtitle:"Dùng khi mới mua đất, ký kết nhận bàn giao nhà đất hoặc lễ Tạ Đất (Tạ Thổ Công Long Mạch)",categoryBadge:"Nhà Đất • Tạ Thổ Thần",bowRule:"Đặt lễ tại khu đất mới hoặc bàn thờ Gia thần, thắp 3 hoặc 5 nén hương, lễ 3 lạy 3 vái kính cáo Thổ Địa Long Mạch.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm",offeringsByRegion:{bac:["Hương thơm, hoa hồng hoặc cúc vàng, đĩa ngũ quả, trầu cau têm cánh phượng, 3 chén rượu, 3 chén trà, 1 đĩa muối gạo","Gà trống luộc ngậm hoa hồng, đĩa xôi gấc đỏ, bộ tam sên (thịt luộc, trứng luộc, tôm luộc) kính cáo Thổ Thần Long Mạch"],trung:["Hương trầm, hoa tươi, mâm ngũ quả, trầu cau, rượu trắng, trà thơm, nến đỏ, đĩa gạo muối","Gà luộc hoặc heo quay, xôi đậu xanh dâng Ngài Bản Xứ Thổ Địa và Tiền Chủ Hậu Chủ cai quản phần đất"],nam:["Bình hoa tươi, mâm ngũ quả, nhang đèn, trầu cau, trà rượu, nước lọc, đĩa muối gạo","Bộ tam sên hoặc gà luộc / heo quay, xôi gấc kính lễ Ông Địa – Thổ Thần – Long Mạch tại khu đất mới"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ Chư Vị Tôn Thần.
- Con kính lạy Ngài Bản Cảnh Thành Hoàng, Ngài Bản Xứ Thổ Địa Phúc Đức Chính Thần, Ngài Ngũ Phương Long Mạch Tiếp Dẫn Tài Thần, cùng chư vị Tiền Chủ – Hậu Chủ cai quản khu đất này.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Địa chỉ khu đất / gia trạch hành lễ: ${n.address||"................................................................"}

Nhờ hồng phúc Tổ tiên và ân đức Chư vị Tôn thần, nay gia đình chúng con đủ duyên lành tiếp nhận và làm chủ phần đất / cơ ngơi tại địa chỉ trên (hoặc cử hành lễ Tạ Đất kính tạ ân đức Thổ Thần Long Mạch). Chúng con thành tâm sắm sửa hương hoa phẩm vật, trầu rượu trà quả kính dâng trước án.

Cúi xin Chư vị Tôn thần, Thổ Địa Long Mạch chứng giám lòng thành, hoan hỷ tiếp nhận gia đình tín chủ con, trấn trạch an gia, giữ gìn long mạch bền vững, cho đất lành sinh vượng khí, gia đạo bình an, công việc thuận buồm xuôi gió, tài lộc ngày một hưng long.

Tín chủ con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-xuat-hanh-nham-chuc",daiSuMatch:"xuat-hanh",title:"Văn Khấn Lễ Xuất Hành Đi Xa, Nhậm Chức & Cầu Công Danh",subtitle:"Dùng mọi ngày trong năm khi xuất hành công tác, đi xa, nhận chức vụ mới, thi cử hoặc ký kết đại sự",categoryBadge:"Xuất Hành • Công Danh",bowRule:"Thắp hương trước bàn thờ Thần linh và Gia tiên tại nhà trước giờ lành xuất hành, lễ 3 lạy 3 vái.",incenseCount:"Thắp 3 nén hương thơm trước giờ xuất hành",offeringsByRegion:{bac:["Hương thơm, bình hoa tươi, đĩa trái cây thanh khiết, trầu cau, 3 chén nước trong hoặc trà thơm dâng bàn thờ gia đình","Có thể thêm đĩa xôi gấc hoặc bánh ngọt trang trọng khi làm lễ kính cáo Gia tiên ngày nhận chức vụ / công việc mới"],trung:["Hương trầm, hoa cúc tươi, đĩa trái cây ngũ quả, trà thơm, nước tịnh dâng kính Thổ Công và Tổ tiên trước giờ khởi hành","Xôi chè thanh tịnh cầu công danh hanh thông, xuất hành gặp quý nhân phù trợ"],nam:["Bình bông tươi, đĩa trái cây tươi sáng, nhang thơm, trà nước thanh khiết dâng bàn thờ Thần linh và Cửu Huyền Thất Tổ","Bánh trái hoặc xôi ngọt kính cáo Ông Bà phù hộ đi xa bình an, nhận nhiệm sở mới thuận lợi vẻ vang"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản Gia Thổ Địa Long Mạch Tôn Thần, Ngũ Phương Ngũ Lộ Hành Khiển Tôn Thần.
- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Liệt vị Gia tiên tiền tổ nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Hiện ngụ tại: ${n.address||"................................................................"}

Hôm nay nhân ngày lành giờ tốt Hoàng đạo, tín chủ con chuẩn bị khởi sự xuất hành đi xa / bước vào đảm nhận công việc, chức trách mới. Trước lúc lên đường khởi sự, con thành tâm sửa biện hương hoa trà quả kính dâng trước án, dốc lòng kính cáo Chư vị Tôn thần cùng Gia tiên nội ngoại.

Cúi xin Chư vị Tôn thần và Liệt vị Tổ tiên thương xót con cháu, chứng giám tâm thành, dẫn lối soi đường cho con chuyến này xuất hành vạn dặm bình an, chân cứng đá mềm; công việc, nhiệm sở mới được trí sáng tâm minh, trên thuận dưới hòa, gặp nhiều quý nhân tương trợ, sự nghiệp công danh hanh thông vững bền.

Con lễ bạc tâm thành, trước án kính lễ, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}},{id:"khan-tao-mo-ta-mo",title:"Văn Khấn Lễ Tảo Mộ, Tạ Mộ & Tu Sửa Phần Mộ Gia Tiên",subtitle:"Dùng khi đi thăm viếng, dọn cỏ đắp mộ dịp Tiết Thanh Minh, Chạp Mộ cuối năm hoặc tu sửa phần mộ",categoryBadge:"Tảo Mộ • Thanh Minh • Tạ Mộ",bowRule:"Khấn trình Thần linh Sơn Thần Thổ Địa cai quản khu nghĩa trang trước, sau đó mới khấn tại phần mộ Tổ tiên (3 vái hoặc 4 lạy).",incenseCount:"Thắp 3 nén hương tại ban Thần linh nghĩa trang và 3 nén tại phần mộ",offeringsByRegion:{bac:["Hương trầm, hoa cúc vàng/trắng, trầu cau, đĩa trái cây tươi, rượu trắng, trà, nước sạch, xôi gà hoặc giò chả thanh tịnh","Dụng cụ phát quang cỏ dại, đắp thêm đất mới sạch sẽ quanh ngôi mộ theo phong tục Tiết Thanh Minh & Lễ Chạp Mộ"],trung:["Hương trầm, hoa tươi, trầu cau têm, trà rượu, trái cây, bánh trái dâng Sơn Thần Thổ Địa và phần mộ Tiên linh","Lau dọn bia mộ sạch sẽ, thắp hương cho các ngôi mộ lân cận thể hiện lòng nhân hậu"],nam:["Bông tươi, mâm trái cây, nhang đèn, trà rượu, bánh tét hoặc xôi thịt dâng lễ Tảo Mộ Ông Bà Tổ Tiên","Dọn dẹp cỏ xung quanh, vun đắp phần mộ khang trang ấm cúng"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=x(n.worshipperRole),e=(n.spouseOrPartnerName||"").trim()?n.worshipperRole&&n.worshipperRole!=="auto"?v(n.spouseOrPartnerName||"",n.worshipperRole).trim():(n.spouseOrPartnerName||"").trim():"Chư vị Tiên linh Tổ tiên Gia tộc";return`Nam mô A Di Đà Phật! (3 lần, 3 vái)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Hoàng Thiên Hậu Thổ, Ngài Sơn Thần, Thổ Địa, Long Mạch Tôn Thần cùng Chư vị Tôn thần cai quản khu vực nghĩa trang này.
- Con kính lạy Hương linh: ${e}.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày ${n.lunar.dayCanChi}.

${i.petitionerTitle} là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến ngụ tại: ${n.address||"................................................................"}

Hôm nay nhân ngày lành tháng tốt, con cháu chúng con nhớ ơn đức sinh thành dưỡng dục của Tổ tiên, thành tâm sắm sửa hương hoa lễ vật, trầu rượu trà quả đến trước phần mộ kính dâng lên Chư vị Tôn thần Thổ Địa Long Mạch và Hương linh ${e}.

Trước hết, chúng con cảm tạ Chư vị Tôn thần Sơn Thần, Thổ Địa, Long Mạch đã che chở giữ gìn cho ngôi mộ phần của Tiên linh gia tộc luôn được yên ổn, phong thủy hiền hòa; đồng thời xin phép các Ngài cho con cháu được dọn dẹp, chăm sóc, vun đắp (hoặc tu sửa) phần mộ được khang trang sạch sẽ.

Chúng con cũng thành tâm kính mời Hương linh ${e} hiển linh chứng giám lòng hiếu thảo, thụ hưởng lễ vật và phù hộ độ trì cho toàn thể con cháu nội ngoại luôn mạnh khỏe bình an, gia đạo hưng long, vạn sự tốt lành.

Chúng con lễ bạc tâm thành, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 vái)`}},{id:"khan-gio-dau-dai-tuong",title:"Văn Khấn Lễ Giỗ Đầu (Tiểu Tường) & Giỗ Hết (Đại Tường)",subtitle:"Chuẩn Thọ Mai Gia Lễ dành riêng cho lễ Giỗ Đầu (tròn 1 năm) và lễ Giỗ Hết (tròn 2 năm)",categoryBadge:"Giỗ Đầu • Giỗ Hết (Thọ Mai Gia Lễ)",bowRule:"Theo Thọ Mai Gia Lễ: Đây là hai kỳ giỗ còn trong tang chế (Hung tế chuyển sang Cát tế), con cháu ăn vận trang nghiêm, lễ 4 lạy 3 vái.",incenseCount:"Thắp 3 nén hương trầm trang nghiêm",offeringsByRegion:{bac:["Mâm cơm cúng trang trọng tinh khiết (gà luộc, xôi, canh măng, giò, nem...), hương hoa tươi, trầu cau, rượu trà, trái cây","Theo Thọ Mai Gia Lễ: Lễ Tiểu Tường (tròn 1 năm) và Đại Tường (tròn 2 năm, chuẩn bị trừ phục mãn tang) làm lễ cáo Thổ Thần trước rồi khấn trước linh sàng"],trung:["Mâm cỗ cúng truyền thống xứ Huế trang nghiêm, hương trầm, hoa cúc, trầu cau, trà thơm, rượu trắng, bánh trái","Con cháu tề tựu đông đủ tưởng niệm công đức sinh thành tròn năm Tiểu Tường / Đại Tường"],nam:["Mâm cơm cúng truyền thống những món sinh thời người đã khuất yêu thích, bình bông huệ/cúc trắng vàng, mâm trái cây, trà rượu","Gia quyến thành kính dâng hương lễ Giỗ Đầu (Giáp năm) hoặc Giỗ Hết (Mãn tang 2 năm)"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=x(n.worshipperRole),e=(n.spouseOrPartnerName||"").trim()?n.worshipperRole&&n.worshipperRole!=="auto"?v(n.spouseOrPartnerName||"",n.worshipperRole).trim():(n.spouseOrPartnerName||"").trim():i.neutralHonorific||"Tiên linh chính kỵ";return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản Gia Thổ Địa Long Mạch Tôn Thần.
- Con kính lạy Liệt vị Gia tiên tiền tổ nội ngoại, và thành tâm kính lạy Hương linh: ${e}.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (tức ngày ${n.solarDateStr} Dương lịch), nhằm ngày ${n.lunar.dayCanChi} – Chính ngày lễ Tưởng Niệm Tiểu Tường (Giỗ Đầu tròn năm) / Đại Tường (Giỗ Hết hai năm).

${i.petitionerTitle} là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến nội ngoại ngụ tại: ${n.address||"................................................................"}

Thấm thoắt thời gian thoi đưa, ngày tháng qua mau, nay đến kỳ lễ Giỗ Đầu (Tiểu Tường) / Giỗ Hết (Đại Tường) của Hương linh ${e}. Con cháu chúng con tưởng nhớ công ơn sinh thành dưỡng dục sâu nặng khôn nguôi, tuân theo điển lễ cổ truyền Thọ Mai Gia Lễ, thành tâm sắm sửa hương hoa phẩm vật, mâm cỗ trầu rượu kính dâng trước linh tọa.

Cúi xin Chư vị Tôn thần Bản gia chứng giám và tác thành; thành tâm kính thỉnh Hương linh ${e} chứng giám tấm lòng hiếu kính của toàn thể gia quyến, thụ hưởng lễ vật, siêu sinh tịnh độ nơi miền cực lạc và anh linh phù hộ độ trì cho con cháu trong nhà bình an khỏe mạnh, hiếu hòa đoàn kết.

Chúng con lễ bạc tâm thành, trước linh sàng cúi đầu kính lễ.

Nam mô A Di Đà Phật! (3 lần, 4 lạy)`}},{id:"khan-than-tai-tho-dia",title:"Văn Khấn Thần Tài – Thổ Địa (Mùng 10 & Cầu Tài Lộc)",subtitle:"Dùng vào ngày Vía Thần Tài (Mùng 10 tháng Giêng), Mùng 10 hàng tháng hoặc cúng cầu lộc kinh doanh",categoryBadge:"Thần Tài • Thổ Địa",bowRule:"Lau dọn bàn thờ Thần Tài sạch sẽ bằng nước thơm/bưởi, thay nước mới trong 5 chén và tô Minh Đường Tụ Thủy, thắp 3 hoặc 5 nén hương.",incenseCount:"Thắp 3 hoặc 5 nén hương thơm tại ban Thần Tài – Ông Địa",offeringsByRegion:{bac:["Bình hoa cúc vàng hoặc đồng tiền tươi, mâm ngũ quả, 5 chén nước sạch, 3 chén rượu, hũ gạo – muối – nước đầy đặn","Ngày Vía Thần Tài (Mùng 10): Bộ tam sên (thịt ba chỉ luộc, 3 quả trứng luộc, 3 con tôm/cua luộc), xôi gấc hoặc bánh bao tài lộc"],trung:["Hoa tươi sắc vàng/đỏ, mâm trái cây, nhang trầm, đèn sáng, trà rượu, bộ tam sên hoặc cá lóc nướng / heo quay","Giữ bàn thờ Thần Tài – Thổ Địa quang đãng, sạch sẽ đón tài khí vào cửa hàng"],nam:["Cá lóc nướng trui nguyên con (đặc trưng Nam Bộ ngày Vía Thần Tài), bộ tam sên, thịt heo quay bánh hỏi, mâm trái cây (dừa, xoài, thanh long...)","Hoa đồng tiền hoặc cúc vàng, 5 ly nước/rượu xếp hình chữ thập, tô bông thả cánh hoa Minh Đường Tụ Thủy"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=n.lunar.month===1&&n.lunar.day===10;return`Nam mô A Di Đà Phật! (3 lần, 3 vái)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ Chư Vị Tôn Thần.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
- Con kính lạy Ngài Gia Môn Thổ Phủ, Thổ Chủ Tài Thần, Ngài Bản Gia Thổ Địa Long Mạch Tôn Thần, các Ngài Thần Tài vị tiền, Tiền Hậu Địa Chủ Tài Thần.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr})${i?" – Chính ngày Vía Thần Tài đầu xuân năm mới":""}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Ngụ tại (hoặc kinh doanh tại): ${n.address||"................................................................"}

Thành tâm sửa biện hương hoa, lễ vật, kim ngân, trà quả và các thứ cúng dâng, bày ra trước án kính mời Ngài Thần Tài tiền vị và Ngài Thổ Địa Tôn Thần chứng giám.

Cúi xin Thần Tài thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật, phù trì tín chủ chúng con an ninh khang thái, vạn sự tốt lành, gia đạo hưng long thịnh vượng, lộc tài tăng tiến, khách xa dẫn đến khách gần tìm về, buôn bán hanh thông, sở cầu tất ứng, sở nguyện tòng tâm.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 vái)`}},{id:"khan-boc-bat-huong-bao-sai",title:"Văn Khấn Tỉa Chân Nhang, Bao Sái Bàn Thờ & An Vị Bát Hương",subtitle:"Dùng khi xin phép lau dọn bàn thờ, tỉa chân nhang cuối năm hoặc an vị bát hương mới trang nghiêm",categoryBadge:"Bao Sái • An Vị Bàn Thờ",bowRule:"Thắp 3 nén hương xin phép Chư vị Tôn thần & Gia tiên tạm lánh trước khi lau dọn; lau bằng khăn sạch & nước ngũ vị hương ấm.",incenseCount:"Thắp 3 nén hương xin phép trước khi bao sái và 3 nén an vị sau khi hoàn tất",offeringsByRegion:{bac:["Đĩa hoa tươi, đĩa trái cây thanh khiết, trầu cau, 3 chén nước ấm / trà thơm, 1 chén rượu trắng","Nước ấm đun ngũ vị hương (quế, hồi, đinh hương, bạch đàn, gừng sả) hoặc rượu gừng ấm cùng khăn sạch chuyên dụng lau bàn thờ"],trung:["Hương trầm Huế, hoa cúc tươi, đĩa ngũ quả, trà thơm, nước ngũ vị thảo mộc ấm để bao sái thanh tịnh","Giữ cố định vị trí bát hương không xê dịch mạnh, tỉa chân nhang để lại số lẻ (3, 5, 7 hoặc 9 chân nhang đẹp)"],nam:["Bình hoa tươi, trái cây ngũ quả, trà thơm, nước rượu gừng ấm hoặc nước bưởi thơm thanh khiết để lau dọn bàn thờ","Chân nhang rút ra đem hóa tro sạch sẽ, tuyệt đối không vứt nơi ô uế"]},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 vái)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản Gia Thổ Địa Long Mạch Tôn Thần, Ngũ Phương Ngũ Thổ Phúc Đức Chính Thần.
- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Liệt vị Gia tiên tiền tổ nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhằm ngày lành giờ tốt.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến ngụ tại: ${n.address||"................................................................"}

Con thành tâm thắp nén tâm hương kính cáo Chư vị Tôn thần cùng Gia tiên nội ngoại: Vì muốn nơi thờ tự luôn được trang nghiêm, thanh tịnh, ấm áp hương khói, hôm nay tín chủ con xin phép được tỉa chân nhang, bao sái lau dọn bàn thờ sạch sẽ (hoặc an vị tôn tượng, bát hương trang nghiêm).

Cúi xin Chư vị Tôn thần và Liệt vị Gia tiên hoan hỷ chứng giám, tạm lánh sang một bên trong lúc con cháu bao sái dọn dẹp; nếu trong lúc thực hiện có điều gì sơ suất vụng về cúi xin lượng thứ đại xá. Sau khi hoàn tất, kính thỉnh Chư vị Tôn thần và Gia tiên an tọa như cũ, tiếp tục hộ trì cho gia đình chúng con bình an khang thái, gia đạo hưng vượng.

Con lễ bạc tâm thành, trước án kính lễ.

Nam mô A Di Đà Phật! (3 lần, 3 vái)`}},{id:"khan-cung-mu-day-thang",title:"Văn Khấn Lễ Cúng Mụ (12 Bà Mụ) Đầy Tháng & Thôi Nôi Cho Bé",subtitle:"Dùng trong lễ Đầy Tháng (tròn 1 tháng) hoặc Thôi Nôi (tròn 1 tuổi) cầu bé hay ăn chóng lớn, bình an thông tuệ",categoryBadge:"Đầy Tháng • Thôi Nôi Cho Bé",bowRule:"Bày 12 phần lễ nhỏ cân đối kính 12 Bà Mụ và 1 phần lễ lớn hơn kính Bà Chúa Tiên Nương, thắp 3 nén hương, khấn trang nghiêm.",incenseCount:"Thắp 3 nén hương thơm thanh dịu",offeringsByRegion:{bac:["12 bát chè nhỏ + 1 bát chè lớn (bé gái thường cúng chè trôi nước, bé trai chè đậu/xôi gấc), 12 đĩa xôi nhỏ + 1 đĩa xôi lớn","Hoa tươi (hoa đồng tiền / cát tường), mâm ngũ quả, trầu têm cánh phượng, gà luộc chéo cánh dâng kính 12 Bà Mụ & Đức Ông"],trung:["12 chén chè + 1 tô chè lớn, 12 đĩa xôi + 1 đĩa xôi lớn, hoa tươi, trái cây, trầu cau, trà nước thanh khiết","Lễ Thôi Nôi có thêm mâm đồ vật chọn nghề tương lai (sách, bút, ống nghe, máy tính, gương lược...) cho bé bốc đầu đời"],nam:["12 chén chè trôi nước (bé gái) hoặc chè đậu trắng (bé trai) + 1 tô lớn, 12 đĩa xôi gấc + 1 đĩa xôi lớn, gà luộc hoặc vịt luộc",'Bình bông cát tường, mâm trái cây tươi, trầu cau, trà rượu (kèm nghi thức khai hoa "Miệng hay trăng, miệng hay hoa" chúc phúc cho bé)']},generateBody:n=>{const h=s(n.ownerBirthYear);return`Nam mô A Di Đà Phật! (3 lần, 3 vái)

- Con kính lạy Đệ nhất Thiên tỷ đại tiên chúa, Đệ nhị Thiên đế đại tiên chúa, Đệ tam Thiên Mụ đại tiên chúa.
- Con kính lạy Tam thập lục cung Chư vị Tiên Nương (12 Bà Mụ và 3 Đức Ông Thánh Sư, Tổ Sư, Tiên Sư chuyên lo việc thai sản dưỡng dục).
- Con kính lạy Ngài Bản Gia Thổ Công Táo Quân cùng Liệt vị Gia tiên nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}).

Vợ chồng tín chủ con là: ${n.ownerName||"................................"} (sinh năm ${n.ownerBirthYear} – ${h.full})${n.spouseOrPartnerName?` cùng phối ngẫu là ${n.spouseOrPartnerName}`:""}.
Hiện ngụ tại: ${n.address||"................................................................"}

Nhờ ơn Trời Phật, Chư vị Tiên Nương 12 Bà Mụ nặn ra hình hài, dạy bảo nâng niu và hồng phúc Tổ tiên che chở, gia đình chúng con sinh hạ được cháu bé mạnh khỏe vuông tròn, nay nhân ngày lành cử hành lễ Đầy Tháng / Thôi Nôi cho cháu.

Chúng con thành tâm sửa biện hương hoa lễ vật, xôi chè phẩm quả bày trước án kính dâng Chư vị Tiên Nương, Ba Đức Ông cùng Thần linh Gia tiên. Cúi xin các Ngài chứng giám lòng thành, ban phước lành cho cháu bé hay ăn chóng lớn, ngủ yên không giật mình, thân thể khỏe mạnh, trí tuệ sáng láng, lớn lên hiếu thảo thành tài, suốt đời hưởng nhiều phúc lộc bình an.

Gia đình chúng con lễ bạc tâm thành, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 vái)`}},{id:"khan-tat-nien-hoa-vang",title:"Văn Khấn Lễ Tất Niên Cuối Năm & Lễ Hóa Vàng Tiễn Tổ Tiên",subtitle:"Dùng vào chiều 29/30 Tết (rước Ông Bà về ăn Tết) hoặc lễ Hóa Vàng (Mùng 3 – Mùng 5 Tết tiễn Tổ tiên)",categoryBadge:"Tất Niên • Hóa Vàng Ngày Tết",bowRule:"Cả gia đình tề tựu trang nghiêm trước bàn thờ Gia tiên, thắp 3 hoặc 5 nén hương trầm, lễ 4 lạy 3 vái.",incenseCount:"Thắp 3 hoặc 5 nén hương trầm ngày Tết",offeringsByRegion:{bac:["Mâm cỗ Tết truyền thống miền Bắc: Bánh chưng xanh, gà trống luộc, canh măng móng giò, giò lụa, thịt đông, nem rán, dưa hành","Mâm ngũ quả, hoa đào / cành quất, hương trầm, trầu cau, rượu ngon, trà sen kính rước (hoặc cung tiễn) Gia tiên dịp Tết"],trung:["Bánh tét, nem chả Huế, thịt heo ngâm mắm, dưa món, gà luộc, xôi đậu, mâm ngũ quả, hoa mai / hoa cúc vàng","Hương trầm thơm ấm cúng chiều Tất Niên đoàn viên hoặc lễ Hóa Vàng đầu xuân"],nam:["Bánh tét lá cẩm/nhân chuối, thịt kho tàu hột vịt nước dừa, canh khổ qua nhồi thịt, củ kiệu tôm khô, gà luộc","Mâm ngũ quả Cầu – Dừa – Đủ – Xoài – Sung, nhành mai vàng rực rỡ dâng Cửu Huyền Thất Tổ"]},generateBody:n=>{const h=s(n.ownerBirthYear),i=n.lunar.month===1&&n.lunar.day>=2&&n.lunar.day<=10;return`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Hoàng Thiên Hậu Thổ, Ngài Bản Cảnh Thành Hoàng, Ngài Bản Xứ Thổ Địa, Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Bá Thúc Huynh Đệ, Cửu Huyền Thất Tổ nội ngoại chư vị Hương linh.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}) – ${i?"Ngày lành đầu Xuân cử hành lễ Tạ Năm Mới (Hóa Vàng)":"Buổi chiều cuối năm cử hành lễ Tất Niên đoàn viên"}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến ngụ tại: ${n.address||"................................................................"}

${i?"Tiệc xuân đã mãn, lễ Tết đã thành, hôm nay con cháu thành tâm sửa biện hương hoa trà quả, mâm cỗ lễ tạ Tân niên, hóa kim ngân lễ vật cung tiễn Liệt vị Gia tiên trở về âm cảnh, cúi xin Tổ tiên lưu phúc lưu ân cho toàn gia năm mới an khang thịnh vượng, vạn sự cát tường.":"Năm cũ sắp qua, năm mới sắp đến, con cháu chúng con nhớ ơn đức Tổ tiên dày công gây dựng, thành tâm sắm sửa mâm cỗ Tất Niên, hương hoa phẩm vật dâng lên trước án; kính cáo Chư vị Tôn thần và cung thỉnh Liệt vị Gia tiên nội ngoại về tại gia đường sum họp đón Xuân cùng con cháu, phù hộ cho đại gia đình năm mới bình an, sung túc, thuận hòa."}

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được chứng giám và phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 4 lạy)`}},{id:"khan-le-tiet-trong-nam",title:"Văn Khấn Các Tiết Lễ Trong Năm (Nguyên Tiêu, Hàn Thực, Đoan Ngọ, Vu Lan, Trung Thu)",subtitle:"Tự động khớp đúng lời khấn Rằm tháng Giêng, Hàn Thực 3/3, Đoan Ngọ 5/5, Vu Lan 15/7, Trung Thu 15/8, Cơm Mới 10/10",categoryBadge:"Tiết Lễ Cổ Truyền Quanh Năm",bowRule:"Thắp 3 nén hương thơm trước bàn thờ Thần linh và Gia tiên, thành tâm lễ 3 hoặc 4 lạy.",incenseCount:"Thắp 3 nén hương trầm thanh tịnh",offeringsByRegion:{bac:["Hương hoa tươi, trầu cau, mâm ngũ quả theo mùa, chén nước thanh khiết cùng lễ phẩm đặc trưng từng tiết lễ:","• 15/1 Nguyên Tiêu: Xôi chè | • 3/3 Hàn Thực: Bánh trôi bánh chay | • 5/5 Đoan Ngọ: Rượu nếp, mận vải | • 15/7 Vu Lan: Cỗ chay/mặn báo hiếu | • 15/8 Trung Thu: Bánh nướng bánh dẻo, bưởi hồng"],trung:["Hương trầm, hoa cúc tươi, trái cây theo mùa và lễ vật truyền thống miền Trung theo từng ngày tiết lễ trong năm","Dâng kính Thổ Công Táo Quân và Liệt vị Tổ tiên cầu bốn mùa bình an thuận tiết"],nam:["Bình bông tươi, mâm trái cây theo mùa, nhang đèn, trà thơm; ngày 5/5 Đoan Ngọ có bánh ú tro, trái cây đầu mùa; ngày Vu Lan / Trung Thu có chè, bánh trung thu truyền thống","Gia đình sum họp dâng hương nhớ nguồn cội Ông Bà"]},generateBody:n=>{const h=s(n.ownerBirthYear);let i=`ngày lễ tiết tháng ${n.lunar.month} Âm lịch`;return n.lunar.month===1&&n.lunar.day===15?i="Tết Nguyên Tiêu (Rằm Tháng Giêng – Lễ Thượng Nguyên)":n.lunar.month===3&&n.lunar.day===3?i="Tết Hàn Thực (Mùng 3 Tháng 3 – Dâng Bánh Trôi Bánh Chay)":n.lunar.month===3&&n.lunar.day===10?i="Ngày Giỗ Tổ Hùng Vương (Mùng 10 Tháng 3 – Hướng Về Nguồn Cội)":n.lunar.month===5&&n.lunar.day===5?i="Tết Đoan Ngọ (Mùng 5 Tháng 5 – Cầu Bình An Mùa Hạ)":n.lunar.month===7&&(n.lunar.day===14||n.lunar.day===15)?i="Đại Lễ Vu Lan Báo Hiếu & Tiết Trung Nguyên (Rằm Tháng Bảy)":n.lunar.month===8&&n.lunar.day>=14&&n.lunar.day<=16?i="Tết Trung Thu Đoàn Viên (Rằm Tháng Tám)":n.lunar.month===10&&(n.lunar.day===10||n.lunar.day===15)&&(i="Tết Hạ Nguyên – Tết Cơm Mới (Tháng Mười Âm Lịch)"),`Nam mô A Di Đà Phật! (3 lần, 3 lạy)

- Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
- Con kính lạy Ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân, Ngài Bản Gia Thổ Địa Long Mạch Tôn Thần.
- Con kính lạy Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Cửu Huyền Thất Tổ nội ngoại hai bên.

Hôm nay là ngày ${n.lunar.day} tháng ${n.lunar.month} năm ${n.lunar.yearCanChi} (Dương lịch: ${n.solarDateStr}), nhân dịp ${i}.

Tín chủ con là: ${n.ownerName||"................................"}, sinh năm ${n.ownerBirthYear} (${h.full}).
Cùng toàn thể gia quyến ngụ tại: ${n.address||"................................................................"}

Nhân tiết lễ truyền thống trong năm, con cháu chúng con nhớ ơn Trời Phật, Thần linh che chở và công đức sinh thành của Tổ tiên, thành tâm sửa biện hương hoa trà quả, lễ vật theo mùa dâng lên trước án.

Cúi xin Chư vị Tôn thần cùng Gia tiên tiền tổ chứng giám lòng thành, thụ hưởng lễ vật, phù hộ độ trì cho toàn thể gia đình chúng con bốn mùa xuân hạ thu đông thân tâm an lạc, tật bệnh tiêu trừ, gia đạo sum vầy hòa thuận, công việc hanh thông tốt đẹp.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần, 3 lạy)`}}],P={bac:{id:"bac",styleTitle:"Hoa Văn Đình Đền Cổ Bắc Bộ • Sơn Son Thếp Vàng (Lưỡng Long Chầu Nhật)",hoanhPhiHan:"德 流 光",hoanhPhiViet:"ĐỨC LƯU QUANG",subtitleBanner:"HOÀNH PHI CUỐN THƯ SƠN SON THẾP VÀNG • TRỐNG ĐỒNG ĐÔNG SƠN BẮC BỘ",coupletRightHan:"德 承 先 祖 千 年 盛",coupletRightViet:"ĐỨC THỪA TIÊN TỔ THIÊN NIÊN THỊNH",coupletLeftHan:"福 蔭 兒 孫 百 世 榮",coupletLeftViet:"PHÚC ẤM NHI TÔN BÁCH THẾ VINH",sealTop:"THỌ MAI GIA LỄ • BẮC BỘ",sealMain:"TÂM THÀNH ĐẠI CÁT",primaryColor:"#8B1E1E",secondaryColor:"#D97706",accentColor:"#B91C1C",paperBg:"#FFFDF6",headerGradient:"linear-gradient(180deg, #FFF7DF 0%, #FFFDF6 100%)",borderOuter:"#8B1E1E",borderInner:"#D97706",topCrownSvg:`<svg viewBox="0 0 760 118" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bacGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#B45309"/>
          <stop offset="25%" stop-color="#F59E0B"/>
          <stop offset="50%" stop-color="#FDE68A"/>
          <stop offset="75%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
        <linearGradient id="bacCrimson" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#991B1B"/>
          <stop offset="100%" stop-color="#650A0A"/>
        </linearGradient>
      </defs>
      <!-- Nền diềm mây cổ Bắc Bộ -->
      <path d="M15,98 L745,98" stroke="#8B1E1E" stroke-width="2"/>
      <path d="M35,103 L725,103" stroke="#D97706" stroke-width="1.2" stroke-dasharray="6 4"/>
      <!-- Bút & Kiếm hai bên cuốn thư -->
      <g transform="translate(36, 20)">
        <line x1="20" y1="68" x2="20" y2="8" stroke="#8B1E1E" stroke-width="4" stroke-linecap="round"/>
        <polygon points="20,0 14,14 26,14" fill="#D97706" stroke="#8B1E1E" stroke-width="1.2"/>
        <circle cx="20" cy="38" r="11" fill="#FFF7DF" stroke="#8B1E1E" stroke-width="2"/>
        <text x="20" y="42" text-anchor="middle" font-size="11" font-weight="bold" fill="#8B1E1E">筆</text>
      </g>
      <g transform="translate(684, 20)">
        <line x1="20" y1="68" x2="20" y2="8" stroke="#8B1E1E" stroke-width="4" stroke-linecap="round"/>
        <polygon points="20,0 13,16 27,16" fill="#D97706" stroke="#8B1E1E" stroke-width="1.2"/>
        <rect x="10" y="48" width="20" height="5" rx="2" fill="#D97706" stroke="#8B1E1E" stroke-width="1"/>
        <circle cx="20" cy="34" r="11" fill="#FFF7DF" stroke="#8B1E1E" stroke-width="2"/>
        <text x="20" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#8B1E1E">劍</text>
      </g>
      <!-- Vân mây & Lưỡng Long cách điệu chầu cuốn thư -->
      <path d="M78,76 C95,42 125,28 162,40 C178,20 206,20 222,36 C204,52 190,68 164,74 C135,80 102,84 78,76 Z" fill="url(#bacGold)" stroke="#8B1E1E" stroke-width="1.8"/>
      <path d="M92,62 C112,46 138,44 158,54" fill="none" stroke="#8B1E1E" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="152" cy="40" r="3" fill="#8B1E1E"/>
      <path d="M682,76 C665,42 635,28 598,40 C582,20 554,20 538,36 C556,52 570,68 596,74 C625,80 658,84 682,76 Z" fill="url(#bacGold)" stroke="#8B1E1E" stroke-width="1.8"/>
      <path d="M668,62 C648,46 622,44 602,54" fill="none" stroke="#8B1E1E" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="608" cy="40" r="3" fill="#8B1E1E"/>
      <!-- Mặt nguyệt lửa & Trống đồng trung tâm phía trên -->
      <circle cx="380" cy="18" r="14" fill="url(#bacGold)" stroke="#8B1E1E" stroke-width="2"/>
      <circle cx="380" cy="18" r="6" fill="#991B1B"/>
      <path d="M358,22 Q368,6 380,2 Q392,6 402,22" fill="none" stroke="#D97706" stroke-width="2"/>
      <!-- Cuốn Thư Sơn Son Thếp Vàng chính giữa -->
      <rect x="195" y="28" width="370" height="58" rx="10" fill="url(#bacCrimson)" stroke="url(#bacGold)" stroke-width="3.5"/>
      <rect x="203" y="34" width="354" height="46" rx="6" fill="none" stroke="#FDE68A" stroke-width="1.2" stroke-dasharray="4 3"/>
      <!-- Hai trục cuốn thư hai đầu -->
      <rect x="183" y="24" width="16" height="66" rx="7" fill="url(#bacGold)" stroke="#8B1E1E" stroke-width="2"/>
      <rect x="561" y="24" width="16" height="66" rx="7" fill="url(#bacGold)" stroke="#8B1E1E" stroke-width="2"/>
      <!-- Chữ Hán & Quốc Ngữ trên Hoành Phi Cuốn Thư -->
      <text x="380" y="54" text-anchor="middle" font-family="serif" font-size="20" font-weight="bold" fill="#FDE68A" letter-spacing="8">德 流 光</text>
      <text x="380" y="73" text-anchor="middle" font-family="serif" font-size="12.5" font-weight="bold" fill="#FFFBEB" letter-spacing="3.5">ĐỨC LƯU QUANG • BẮC BỘ CỔ LỄ</text>
    </svg>`,bottomAltarSvg:`<svg viewBox="0 0 760 66" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <!-- Đường diềm Hồi văn chữ Vạn chân sớ -->
      <line x1="20" y1="12" x2="740" y2="12" stroke="#D97706" stroke-width="1.2"/>
      <!-- Đỉnh đồng Tam Sự & Đôi Hạc Chầu Bắc Bộ -->
      <g transform="translate(380, 36)">
        <!-- Đỉnh đồng trung tâm -->
        <path d="M-24,-6 L24,-6 L18,14 L-18,14 Z" fill="#D97706" stroke="#8B1E1E" stroke-width="1.8"/>
        <path d="M-30,-2 C-36,-12 -26,-18 -20,-10" fill="none" stroke="#8B1E1E" stroke-width="2"/>
        <path d="M30,-2 C36,-12 26,-18 20,-10" fill="none" stroke="#8B1E1E" stroke-width="2"/>
        <circle cx="0" cy="-14" r="6" fill="#991B1B" stroke="#D97706" stroke-width="1.5"/>
        <line x1="-14" y1="14" x2="-18" y2="23" stroke="#8B1E1E" stroke-width="2.5"/>
        <line x1="14" y1="14" x2="18" y2="23" stroke="#8B1E1E" stroke-width="2.5"/>
        <line x1="0" y1="14" x2="0" y2="23" stroke="#8B1E1E" stroke-width="2.5"/>
        <!-- Đôi chân nến & Hạc chầu hai bên -->
        <circle cx="-68" cy="4" r="12" fill="#FFF7DF" stroke="#8B1E1E" stroke-width="1.6"/>
        <text x="-68" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#8B1E1E">福</text>
        <circle cx="68" cy="4" r="12" fill="#FFF7DF" stroke="#8B1E1E" stroke-width="1.6"/>
        <text x="68" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#8B1E1E">祿</text>
        <path d="M-260,4 L-92,4" stroke="#8B1E1E" stroke-width="1.5" stroke-dasharray="8 4"/>
        <path d="M92,4 L260,4" stroke="#8B1E1E" stroke-width="1.5" stroke-dasharray="8 4"/>
      </g>
    </svg>`,cornerSvg:`<svg viewBox="0 0 64 64" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
      <path d="M2,2 L60,2 L60,10 L10,10 L10,60 L2,60 Z" fill="#8B1E1E"/>
      <path d="M14,14 L46,14 L46,20 L20,20 L20,46 L14,46 Z" fill="#D97706"/>
      <rect x="24" y="24" width="16" height="16" fill="#FFF7DF" stroke="#8B1E1E" stroke-width="1.8"/>
      <text x="32" y="36" text-anchor="middle" font-size="12" font-weight="bold" fill="#8B1E1E">卍</text>
    </svg>`,watermarkSvg:`<svg viewBox="0 0 300 300" width="310" height="310" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" stroke="#B45309" stroke-width="1.4" opacity="0.11">
        <circle cx="150" cy="150" r="138"/>
        <circle cx="150" cy="150" r="126" stroke-dasharray="6 4"/>
        <circle cx="150" cy="150" r="96"/>
        <circle cx="150" cy="150" r="58"/>
        <circle cx="150" cy="150" r="22" fill="#B45309"/>
        <polygon points="150,70 162,130 222,115 172,150 222,185 162,170 150,230 138,170 78,185 128,150 78,115 138,130" fill="#B45309"/>
      </g>
    </svg>`},trung:{id:"trung",styleTitle:"Hoa Văn Cung Đình Cố Đô Huế • Pháp Lam Hoàng Gia (Lưỡng Phượng Chầu Thọ)",hoanhPhiHan:"飲 河 思 源",hoanhPhiViet:"ẨM HÀ TƯ NGUỒN",subtitleBanner:"KHÁNH VÀNG PHÁP LAM CUNG ĐÌNH HUẾ • NHÀ RƯỜNG CỐ ĐÔ TRỌNG LỄ",coupletRightHan:"祖 功 宗 德 千 年 盛",coupletRightViet:"TỔ CÔNG TÔNG ĐỨC THIÊN NIÊN THỊNH",coupletLeftHan:"子 孝 孫 賢 萬 代 榮",coupletLeftViet:"TỬ HIẾU TÔN HIỀN VẠN ĐẠI VINH",sealTop:"CỐ ĐÔ GIA LỄ • MIỀN TRUNG",sealMain:"PHÚC THỌ KHANG NINH",primaryColor:"#7F1D1D",secondaryColor:"#1E3A8A",accentColor:"#D97706",paperBg:"#FFFEF7",headerGradient:"linear-gradient(180deg, #FEF3C7 0%, #EFF6FF 55%, #FFFEF7 100%)",borderOuter:"#7F1D1D",borderInner:"#1E3A8A",topCrownSvg:`<svg viewBox="0 0 760 118" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hueGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#92400E"/>
          <stop offset="30%" stop-color="#F59E0B"/>
          <stop offset="50%" stop-color="#FEF08A"/>
          <stop offset="70%" stop-color="#F59E0B"/>
          <stop offset="100%" stop-color="#92400E"/>
        </linearGradient>
        <linearGradient id="huePhapLam" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1E3A8A"/>
          <stop offset="50%" stop-color="#7F1D1D"/>
          <stop offset="100%" stop-color="#1E3A8A"/>
        </linearGradient>
      </defs>
      <path d="M15,98 L745,98" stroke="#1E3A8A" stroke-width="2"/>
      <path d="M35,103 L725,103" stroke="#D97706" stroke-width="1.4" stroke-dasharray="10 4"/>
      <!-- Bát Bửu Cung Đình hai bên -->
      <g transform="translate(38, 26)">
        <polygon points="22,4 40,22 22,40 4,22" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="2"/>
        <circle cx="22" cy="22" r="10" fill="#7F1D1D" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="22" y="26" text-anchor="middle" font-size="11" font-weight="bold" fill="#FEF08A">壽</text>
      </g>
      <g transform="translate(678, 26)">
        <polygon points="22,4 40,22 22,40 4,22" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="2"/>
        <circle cx="22" cy="22" r="10" fill="#7F1D1D" stroke="#F59E0B" stroke-width="1.5"/>
        <text x="22" y="26" text-anchor="middle" font-size="11" font-weight="bold" fill="#FEF08A">福</text>
      </g>
      <!-- Cánh Phượng Pháp Lam hai bên -->
      <path d="M90,72 C110,32 148,24 184,38 C166,56 140,76 90,72 Z" fill="url(#hueGold)" stroke="#1E3A8A" stroke-width="1.8"/>
      <path d="M110,56 C132,42 156,42 178,52" fill="none" stroke="#7F1D1D" stroke-width="2"/>
      <path d="M670,72 C650,32 612,24 576,38 C594,56 620,76 670,72 Z" fill="url(#hueGold)" stroke="#1E3A8A" stroke-width="1.8"/>
      <path d="M650,56 C628,42 604,42 582,52" fill="none" stroke="#7F1D1D" stroke-width="2"/>
      <!-- Chữ Đoàn Thọ Hoàng Kim trên đỉnh -->
      <circle cx="380" cy="16" r="13" fill="#1E3A8A" stroke="url(#hueGold)" stroke-width="2.2"/>
      <text x="380" y="21" text-anchor="middle" font-size="13" font-weight="bold" fill="#FEF08A">壽</text>
      <!-- Khánh Vàng Pháp Lam Cung Đình Huế -->
      <path d="M210,30 L550,30 L572,56 L550,84 L210,84 L188,56 Z" fill="url(#huePhapLam)" stroke="url(#hueGold)" stroke-width="3.5"/>
      <path d="M218,36 L542,36 L560,56 L542,78 L218,78 L200,56 Z" fill="none" stroke="#FEF08A" stroke-width="1.2" stroke-dasharray="5 3"/>
      <text x="380" y="54" text-anchor="middle" font-family="serif" font-size="19.5" font-weight="bold" fill="#FEF08A" letter-spacing="7">飲 河 思 源</text>
      <text x="380" y="72" text-anchor="middle" font-family="serif" font-size="12" font-weight="bold" fill="#EFF6FF" letter-spacing="3">ẨM HÀ TƯ NGUỒN • CỐ ĐÔ NGHI LỄ</text>
    </svg>`,bottomAltarSvg:`<svg viewBox="0 0 760 66" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="12" x2="740" y2="12" stroke="#1E3A8A" stroke-width="1.2"/>
      <g transform="translate(380, 36)">
        <!-- Cửu Đỉnh & Hoa Sen Cung Đình Huế -->
        <polygon points="-26,-6 26,-6 20,15 -20,15" fill="#1E3A8A" stroke="#D97706" stroke-width="2"/>
        <path d="M-14,-6 Q0,-24 14,-6" fill="#7F1D1D" stroke="#F59E0B" stroke-width="1.5"/>
        <circle cx="-72" cy="4" r="12" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="1.8"/>
        <text x="-72" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#7F1D1D">孝</text>
        <circle cx="72" cy="4" r="12" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="1.8"/>
        <text x="72" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#7F1D1D">義</text>
        <path d="M-260,4 L-96,4" stroke="#1E3A8A" stroke-width="1.5" stroke-dasharray="10 4"/>
        <path d="M96,4 L260,4" stroke="#1E3A8A" stroke-width="1.5" stroke-dasharray="10 4"/>
      </g>
    </svg>`,cornerSvg:`<svg viewBox="0 0 64 64" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
      <path d="M2,2 L60,2 L60,10 L10,10 L10,60 L2,60 Z" fill="#1E3A8A"/>
      <path d="M14,14 L46,14 L46,20 L20,20 L20,46 L14,46 Z" fill="#D97706"/>
      <polygon points="32,21 43,32 32,43 21,32" fill="#7F1D1D" stroke="#F59E0B" stroke-width="1.6"/>
      <circle cx="32" cy="32" r="4" fill="#FEF08A"/>
    </svg>`,watermarkSvg:`<svg viewBox="0 0 300 300" width="310" height="310" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" stroke="#1E3A8A" stroke-width="1.4" opacity="0.09">
        <polygon points="150,12 248,52 288,150 248,248 150,288 52,248 12,150 52,52"/>
        <circle cx="150" cy="150" r="108"/>
        <circle cx="150" cy="150" r="72" stroke-dasharray="8 5"/>
        <text x="150" y="168" text-anchor="middle" font-size="56" font-family="serif" fill="#1E3A8A">壽</text>
      </g>
    </svg>`},nam:{id:"nam",styleTitle:"Hoa Văn Gia Lễ Nam Bộ • Liễng Cửu Huyền Thất Tổ & Song Hạc Mai Vàng",hoanhPhiHan:"九 玄 七 祖",hoanhPhiViet:"CỬU HUYỀN THẤT TỔ",subtitleBanner:"BỨC LIỄNG THỜ CỬU HUYỀN THẤT TỔ • SONG HẠC LIÊN HOA & MAI VÀNG NAM BỘ",coupletRightHan:"九 玄 七 祖 恩 深 重",coupletRightViet:"CỬU HUYỀN THẤT TỔ ÂN SÂU NẶNG",coupletLeftHan:"百 世 千 秋 福 永 綿",coupletLeftViet:"BÁCH THẾ THIÊN THU PHÚC VỮNG BỀN",sealTop:"GIA LỄ PHƯƠNG NAM • NAM BỘ",sealMain:"CỬU HUYỀN CHỨNG GIÁM",primaryColor:"#991B1B",secondaryColor:"#D97706",accentColor:"#065F46",paperBg:"#FFFDF5",headerGradient:"linear-gradient(180deg, #FEF3C7 0%, #FFFDF5 100%)",borderOuter:"#991B1B",borderInner:"#065F46",topCrownSvg:`<svg viewBox="0 0 760 118" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="namRed" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#B91C1C"/>
          <stop offset="100%" stop-color="#7F1D1D"/>
        </linearGradient>
        <linearGradient id="namGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#B45309"/>
          <stop offset="50%" stop-color="#FBBF24"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
      </defs>
      <path d="M15,98 L745,98" stroke="#991B1B" stroke-width="2"/>
      <path d="M35,103 L725,103" stroke="#065F46" stroke-width="1.3" stroke-dasharray="6 4"/>
      <!-- Cành Mai Vàng 5 Cánh Nam Bộ hai bên -->
      <g transform="translate(52, 46)">
        <circle cx="0" cy="-12" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="11" cy="-4" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="7" cy="9" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="-7" cy="9" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="-11" cy="-4" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="5" fill="#991B1B"/>
      </g>
      <g transform="translate(708, 46)">
        <circle cx="0" cy="-12" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="11" cy="-4" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="7" cy="9" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="-7" cy="9" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="-11" cy="-4" r="7" fill="#FBBF24" stroke="#991B1B" stroke-width="1.2"/>
        <circle cx="0" cy="0" r="5" fill="#991B1B"/>
      </g>
      <!-- Song Hạc & Hoa Sen Đồng Tháp chầu Liễng Cửu Huyền -->
      <path d="M92,70 Q132,26 184,42 Q152,66 92,70 Z" fill="#FBBF24" stroke="#065F46" stroke-width="1.8"/>
      <path d="M668,70 Q628,26 576,42 Q608,66 668,70 Z" fill="#FBBF24" stroke="#065F46" stroke-width="1.8"/>
      <!-- Hoa Sen nở đỉnh Liễng -->
      <path d="M380,4 C387,14 387,22 380,28 C373,22 373,14 380,4 Z" fill="#FBBF24" stroke="#991B1B" stroke-width="1.5"/>
      <path d="M366,10 C374,16 376,23 374,28 C366,25 362,18 366,10 Z" fill="#FDE68A" stroke="#991B1B" stroke-width="1.2"/>
      <path d="M394,10 C386,16 384,23 386,28 C394,25 398,18 394,10 Z" fill="#FDE68A" stroke="#991B1B" stroke-width="1.2"/>
      <!-- Bức Liễng Đỏ Điều Cửu Huyền Thất Tổ -->
      <rect x="192" y="28" width="376" height="58" rx="12" fill="url(#namRed)" stroke="url(#namGold)" stroke-width="3.5"/>
      <rect x="200" y="34" width="360" height="46" rx="8" fill="none" stroke="#FDE68A" stroke-width="1.3"/>
      <text x="380" y="54" text-anchor="middle" font-family="serif" font-size="19.5" font-weight="bold" fill="#FEF08A" letter-spacing="7">九 玄 七 祖</text>
      <text x="380" y="73" text-anchor="middle" font-family="serif" font-size="12" font-weight="bold" fill="#FFFBEB" letter-spacing="3">CỬU HUYỀN THẤT TỔ • NAM BỘ GIA LỄ</text>
    </svg>`,bottomAltarSvg:`<svg viewBox="0 0 760 66" width="100%" height="auto" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="12" x2="740" y2="12" stroke="#065F46" stroke-width="1.2"/>
      <g transform="translate(380, 36)">
        <!-- Hoa Sen & Lư Đồng Nam Bộ -->
        <path d="M0,-14 C8,-4 8,6 0,14 C-8,6 -8,-4 0,-14 Z" fill="#FBBF24" stroke="#991B1B" stroke-width="1.6"/>
        <path d="M-16,-6 C-6,-2 -4,8 -6,14 C-16,10 -20,2 -16,-6 Z" fill="#FDE68A" stroke="#991B1B" stroke-width="1.4"/>
        <path d="M16,-6 C6,-2 4,8 6,14 C16,10 20,2 16,-6 Z" fill="#FDE68A" stroke="#991B1B" stroke-width="1.4"/>
        <rect x="-24" y="13" width="48" height="7" rx="3" fill="#065F46"/>
        <circle cx="-72" cy="4" r="12" fill="#FEF3C7" stroke="#065F46" stroke-width="1.8"/>
        <text x="-72" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#991B1B">孝</text>
        <circle cx="72" cy="4" r="12" fill="#FEF3C7" stroke="#065F46" stroke-width="1.8"/>
        <text x="72" y="8" text-anchor="middle" font-size="11" font-weight="bold" fill="#991B1B">順</text>
        <path d="M-260,4 L-96,4" stroke="#991B1B" stroke-width="1.5" stroke-dasharray="8 4"/>
        <path d="M96,4 L260,4" stroke="#991B1B" stroke-width="1.5" stroke-dasharray="8 4"/>
      </g>
    </svg>`,cornerSvg:`<svg viewBox="0 0 64 64" width="48" height="48" xmlns="http://www.w3.org/2000/svg">
      <path d="M2,2 L60,2 L60,10 L10,10 L10,60 L2,60 Z" fill="#991B1B"/>
      <path d="M14,14 L46,14 L46,20 L20,20 L20,46 L14,46 Z" fill="#065F46"/>
      <circle cx="32" cy="32" r="10" fill="#FBBF24" stroke="#991B1B" stroke-width="1.6"/>
      <circle cx="32" cy="32" r="4" fill="#991B1B"/>
    </svg>`,watermarkSvg:`<svg viewBox="0 0 300 300" width="310" height="310" xmlns="http://www.w3.org/2000/svg">
      <g fill="none" stroke="#991B1B" stroke-width="1.4" opacity="0.09">
        <circle cx="150" cy="150" r="132"/>
        <circle cx="150" cy="150" r="98" stroke-dasharray="6 4"/>
        <path d="M150,55 C172,95 172,135 150,175 C128,135 128,95 150,55 Z"/>
        <path d="M105,85 C135,108 145,142 138,175 C106,158 92,122 105,85 Z"/>
        <path d="M195,85 C165,108 155,142 162,175 C194,158 208,122 195,85 Z"/>
        <text x="150" y="218" text-anchor="middle" font-size="22" font-family="serif" fill="#991B1B">九 玄 七 祖</text>
      </g>
    </svg>`}};function A(n){const h=document.getElementById("lichviet-a4-modal-overlay");h&&h.remove();const i=s(n.params.ownerBirthYear),e=JSON.stringify(P),t=JSON.stringify(D),g=n.params.mien||"bac",c=`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${n.title} - Bản In Sớ Khấn Hoa Văn Vùng Miền A4</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,500;0,700;0,900;1,500&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm; }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }
    :root {
      --primary: #8B1E1E;
      --secondary: #D97706;
      --accent: #B91C1C;
      --paper-bg: #FFFDF6;
      --header-grad: linear-gradient(180deg, #FFF7DF 0%, #FFFDF6 100%);
      --border-outer: #8B1E1E;
      --border-inner: #D97706;
    }
    body {
      margin: 0;
      padding: 12px;
      background: #E9DEC7;
      color: #1C140D;
      font-family: 'Noto Serif', Georgia, serif;
      line-height: 1.72;
    }
    /* Thanh công cụ tùy chỉnh vùng miền & chế độ in màu trên màn hình */
    .toolbar {
      max-width: 840px;
      margin: 0 auto 14px;
      background: linear-gradient(135deg, #650A0A 0%, #8B1E1E 60%, #991B1B 100%);
      color: #FEF3C7;
      padding: 12px 14px;
      border-radius: 12px;
      border: 2px solid #F59E0B;
      box-shadow: 0 6px 20px rgba(0,0,0,0.22);
      font-family: system-ui, -apple-system, sans-serif;
    }
    .toolbar-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(254, 243, 199, 0.28);
    }
    .toolbar-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      justify-content: space-between;
    }
    .region-group, .mode-group {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .ctrl-btn {
      background: rgba(255, 251, 235, 0.14);
      color: #FEF3C7;
      border: 1.5px solid rgba(245, 158, 11, 0.55);
      padding: 7px 11px;
      border-radius: 8px;
      font-size: 12.5px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .ctrl-btn.active {
      background: #F59E0B;
      color: #1C140D;
      border-color: #FEF08A;
      box-shadow: 0 0 0 2px rgba(254,240,138,0.4);
    }
    .print-btn {
      background: linear-gradient(180deg, #FBBF24 0%, #D97706 100%);
      color: #1C140D;
      border: 2px solid #FEF08A;
      padding: 9px 16px;
      font-weight: 900;
      font-size: 13.5px;
      border-radius: 9px;
      cursor: pointer;
      box-shadow: 0 3px 10px rgba(0,0,0,0.25);
    }
    .back-btn {
      background: rgba(255, 255, 255, 0.18);
      color: #FEF08A;
      border: 2px solid #FBBF24;
      padding: 9px 16px;
      font-weight: 900;
      font-size: 13.5px;
      border-radius: 9px;
      cursor: pointer;
    }
    /* Khung Tờ Sớ A4 Trang Nghiêm */
    .scroll-sheet {
      max-width: 840px;
      margin: 0 auto;
      background: var(--paper-bg);
      border: 4px solid var(--border-outer);
      outline: 2px solid var(--border-inner);
      outline-offset: -9px;
      padding: 20px 18px 24px;
      position: relative;
      box-shadow: 0 10px 30px rgba(45, 20, 10, 0.2);
      overflow: hidden;
    }
    /* Viền gấm trong cùng */
    .scroll-sheet::before {
      content: '';
      position: absolute;
      inset: 13px;
      border: 1px dashed var(--border-inner);
      pointer-events: none;
    }
    /* 4 Góc Hoa Văn Cổ Truyền */
    .corner-ornament {
      position: absolute;
      width: 46px;
      height: 46px;
      z-index: 3;
      pointer-events: none;
    }
    .corner-tl { top: 8px; left: 8px; }
    .corner-tr { top: 8px; right: 8px; transform: scaleX(-1); }
    .corner-bl { bottom: 8px; left: 8px; transform: scaleY(-1); }
    .corner-br { bottom: 8px; right: 8px; transform: scale(-1, -1); }

    /* Hình chìm Trống Đồng / Hoa Sen / Chữ Thọ ở tâm tờ giấy */
    .watermark-center {
      position: absolute;
      top: 54%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 0;
      pointer-events: none;
    }

    /* Hoành phi cuốn thư đầu trang */
    .top-crown {
      position: relative;
      z-index: 2;
      margin: 2px auto 6px;
      text-align: center;
    }
    .header {
      position: relative;
      z-index: 2;
      text-align: center;
      background: var(--header-grad);
      border-top: 1.5px solid var(--border-inner);
      border-bottom: 2px solid var(--border-outer);
      padding: 10px 14px 12px;
      margin-bottom: 14px;
      border-radius: 6px;
    }
    .header .badge {
      display: inline-block;
      color: var(--primary);
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 1.4px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .header h1 {
      margin: 2px 0 6px;
      color: var(--primary);
      font-size: 20px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .header .date-line {
      font-size: 13.5px;
      font-weight: 700;
      color: #3E2723;
    }

    /* Bố cục thân sớ có Đôi Câu Đối Thờ hai bên */
    .scroll-body-layout {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 38px 1fr 38px;
      gap: 10px;
      align-items: stretch;
    }
    @media (max-width: 560px) {
      .scroll-body-layout {
        grid-template-columns: 1fr;
      }
      .scroll-body-layout .couplet-pillar {
        display: none;
      }
    }
    .scroll-body-layout.no-couplets {
      grid-template-columns: 1fr;
    }
    .scroll-body-layout.no-couplets .couplet-pillar {
      display: none;
    }
    .couplet-pillar {
      background: linear-gradient(180deg, var(--primary) 0%, #5C0A0A 100%);
      border: 2px solid var(--secondary);
      border-radius: 18px;
      padding: 12px 4px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      color: #FEF08A;
      text-align: center;
      box-shadow: inset 0 0 0 1px rgba(254, 240, 138, 0.35);
    }
    .couplet-han {
      writing-mode: vertical-rl;
      text-orientation: upright;
      font-size: 15px;
      font-weight: 900;
      letter-spacing: 4px;
      color: #FDE68A;
      margin-bottom: 8px;
    }
    .couplet-viet {
      writing-mode: vertical-rl;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 1.2px;
      color: #FFFBEB;
      opacity: 0.95;
    }
    .couplet-lotus {
      font-size: 14px;
      color: #FBBF24;
    }

    .main-column {
      min-width: 0;
    }
    .meta-box {
      background: rgba(254, 243, 199, 0.45);
      border: 1.5px solid var(--border-inner);
      border-left: 5px solid var(--primary);
      border-radius: 8px;
      padding: 10px 14px;
      margin-bottom: 14px;
      font-size: 13.8px;
    }
    .meta-box h3 {
      margin: 0 0 5px;
      color: var(--primary);
      font-size: 14.5px;
    }
    .meta-box ul {
      margin: 3px 0 0 18px;
      padding: 0;
    }
    .meta-box li {
      margin-bottom: 2px;
    }
    .prayer-content {
      white-space: pre-wrap;
      font-size: 16.5px;
      line-height: 1.82;
      text-align: justify;
      color: #1C140D;
      padding: 6px 4px;
    }

    .bottom-altar {
      position: relative;
      z-index: 2;
      margin-top: 8px;
    }
    .footer-seal {
      position: relative;
      z-index: 2;
      margin-top: 6px;
      padding-top: 10px;
      border-top: 1.5px dashed var(--border-inner);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      font-size: 13px;
      color: #4A3423;
    }
    .seal-stamp-box {
      border: 3px double #B91C1C;
      background: rgba(254, 226, 226, 0.35);
      color: #B91C1C;
      padding: 6px 12px;
      text-align: center;
      border-radius: 4px;
      min-width: 175px;
      transform: rotate(-1.5deg);
    }
    .seal-stamp-top {
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 1px;
      border-bottom: 1px solid #B91C1C;
      padding-bottom: 2px;
      margin-bottom: 3px;
    }
    .seal-stamp-main {
      font-size: 13.5px;
      font-weight: 900;
      letter-spacing: 2px;
    }

    /* Chế độ In Đen Trắng / Tiết Kiệm Mực */
    body.bw-mode .scroll-sheet {
      background: #FFFFFF !important;
      border-color: #111111 !important;
      outline-color: #333333 !important;
      filter: grayscale(100%) contrast(118%);
    }
    body.bw-mode .couplet-pillar {
      background: #FFFFFF !important;
      color: #111111 !important;
      border: 2px solid #111111 !important;
    }
    body.bw-mode .couplet-han,
    body.bw-mode .couplet-viet {
      color: #111111 !important;
    }

    @media print {
      body {
        background: #FFFFFF !important;
        padding: 0 !important;
      }
      .toolbar {
        display: none !important;
      }
      .scroll-sheet {
        max-width: 100% !important;
        box-shadow: none !important;
        margin: 0 !important;
        overflow: visible !important;
        break-inside: auto !important;
        page-break-inside: auto !important;
      }
      .scroll-body-layout {
        display: block !important;
        break-inside: auto !important;
        page-break-inside: auto !important;
      }
      .couplet-pillar {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div class="toolbar-top">
      <div>
        <div style="font-size: 15px; font-weight: 900; color: #FEF08A;">
          📜 SỚ VĂN KHẤN KHỔ A4 • HOA VĂN THỜ CÚNG BA MIỀN
        </div>
        <div id="styleTitleText" style="font-size: 12px; opacity: 0.92; margin-top: 2px;">
          Hoa văn trang nghiêm chuẩn phong tục từng vùng miền
        </div>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 8px;">
        <button class="back-btn" onclick="parent.postMessage('CLOSE_A4_MODAL', '*')">⬅ QUAY LẠI / THOÁT</button>
        <button class="print-btn" onclick="parent.postMessage('SHARE_A4_CARD', '*')">📤 GỬI THIỆP ZALO</button>
        <button class="print-btn" onclick="if(window.parent&&window.parent!==window){parent.postMessage('PRINT_A4_MODAL','*');}else{window.print();}">🖨️ IN / LƯU PDF A4</button>
      </div>
    </div>

    <div class="toolbar-controls">
      <div class="region-group">
        <span style="font-size: 12px; font-weight: 800; color: #FDE68A;">Chọn Hoa Văn:</span>
        <button id="btn-bac" class="ctrl-btn" onclick="setRegionTheme('bac')">🏛️ Miền Bắc</button>
        <button id="btn-trung" class="ctrl-btn" onclick="setRegionTheme('trung')">🏯 Miền Trung</button>
        <button id="btn-nam" class="ctrl-btn" onclick="setRegionTheme('nam')">🪷 Miền Nam</button>
      </div>

      <div class="mode-group">
        <button id="btn-color" class="ctrl-btn active" onclick="setPrintColorMode('color')">🎨 Bản Màu</button>
        <button id="btn-bw" class="ctrl-btn" onclick="setPrintColorMode('bw')">✒️ Đen Trắng</button>
        <button id="btn-couplet" class="ctrl-btn active" onclick="toggleCouplets()">🎋 Đôi Câu Đối</button>
      </div>
    </div>
  </div>

  <div class="scroll-sheet">
    <div id="corner-tl" class="corner-ornament corner-tl"></div>
    <div id="corner-tr" class="corner-ornament corner-tr"></div>
    <div id="corner-bl" class="corner-ornament corner-bl"></div>
    <div id="corner-br" class="corner-ornament corner-br"></div>

    <div id="watermark-center" class="watermark-center"></div>
    <div id="top-crown" class="top-crown"></div>

    <div class="header">
      <div id="subtitle-banner" class="badge"></div>
      <h1>${n.title}</h1>
      <div class="date-line">
        Ngày ${n.params.lunar.day} tháng ${n.params.lunar.month} năm ${n.params.lunar.yearCanChi}
        (Dương lịch: ${n.params.solarDateStr}) • Giờ hành lễ: Giờ Hoàng Đạo
      </div>
    </div>

    <div id="scroll-body-layout" class="scroll-body-layout">
      <div class="couplet-pillar">
        <span class="couplet-lotus">❖</span>
        <div id="couplet-left-han" class="couplet-han"></div>
        <div id="couplet-left-viet" class="couplet-viet"></div>
        <span class="couplet-lotus">🪷</span>
      </div>

      <div class="main-column">
        <div class="meta-box">
          <h3 id="offerings-heading">1. Chuẩn bị Mâm Lễ & Phép Tắc Hành Lễ:</h3>
          <ul>
            ${n.offerings.map(d=>`<li>${d}</li>`).join("")}
            <li><strong>Phép hành lễ:</strong> ${n.ritualRule}</li>
          </ul>
        </div>

        <div class="prayer-content">${n.bodyText}</div>
      </div>

      <div class="couplet-pillar">
        <span class="couplet-lotus">❖</span>
        <div id="couplet-right-han" class="couplet-han"></div>
        <div id="couplet-right-viet" class="couplet-viet"></div>
        <span class="couplet-lotus">🪷</span>
      </div>
    </div>

    <div id="bottom-altar" class="bottom-altar"></div>

    <div class="footer-seal">
      <div>
        Tín chủ hành lễ: <strong>${n.params.ownerName||"................................"}</strong>
        (${n.params.ownerBirthYear} – ${i.full})<br/>
        Địa chỉ: <span>${n.params.address||"................................................................"}</span><br/>
        <em>Sau khi khấn và hết 2/3 tuần hương, gia chủ lễ tạ 4 lạy rồi đem tờ sớ văn khấn này hóa vàng cùng tiền mã.</em>
      </div>
      <div class="seal-stamp-box">
        <div id="seal-top" class="seal-stamp-top"></div>
        <div id="seal-main" class="seal-stamp-main"></div>
      </div>
    </div>
  </div>

  <script>
    const THEMES = ${e};
    const MIEN_INFO = ${t};
    let showCouplets = true;

    function setRegionTheme(mien) {
      const t = THEMES[mien] || THEMES.bac;
      const mInfo = MIEN_INFO[mien] || MIEN_INFO.bac;
      const root = document.documentElement;
      root.style.setProperty('--primary', t.primaryColor);
      root.style.setProperty('--secondary', t.secondaryColor);
      root.style.setProperty('--accent', t.accentColor);
      root.style.setProperty('--paper-bg', t.paperBg);
      root.style.setProperty('--header-grad', t.headerGradient);
      root.style.setProperty('--border-outer', t.borderOuter);
      root.style.setProperty('--border-inner', t.borderInner);

      document.getElementById('styleTitleText').textContent = '✦ Đang áp dụng: ' + t.styleTitle;
      document.getElementById('top-crown').innerHTML = t.topCrownSvg;
      document.getElementById('bottom-altar').innerHTML = t.bottomAltarSvg;
      document.getElementById('watermark-center').innerHTML = t.watermarkSvg;
      document.getElementById('corner-tl').innerHTML = t.cornerSvg;
      document.getElementById('corner-tr').innerHTML = t.cornerSvg;
      document.getElementById('corner-bl').innerHTML = t.cornerSvg;
      document.getElementById('corner-br').innerHTML = t.cornerSvg;

      document.getElementById('subtitle-banner').textContent = t.subtitleBanner;
      document.getElementById('couplet-right-han').textContent = t.coupletRightHan;
      document.getElementById('couplet-right-viet').textContent = t.coupletRightViet;
      document.getElementById('couplet-left-han').textContent = t.coupletLeftHan;
      document.getElementById('couplet-left-viet').textContent = t.coupletLeftViet;
      document.getElementById('seal-top').textContent = t.sealTop;
      document.getElementById('seal-main').textContent = t.sealMain;
      document.getElementById('offerings-heading').textContent =
        '1. Chuẩn bị Mâm Lễ (' + mInfo.shortName + ') & Phép Tắc Hành Lễ:';

      ['bac', 'trung', 'nam'].forEach(function(k) {
        const btn = document.getElementById('btn-' + k);
        if (btn) btn.className = 'ctrl-btn' + (k === mien ? ' active' : '');
      });
    }

    function setPrintColorMode(mode) {
      if (mode === 'bw') {
        document.body.classList.add('bw-mode');
        document.getElementById('btn-bw').classList.add('active');
        document.getElementById('btn-color').classList.remove('active');
      } else {
        document.body.classList.remove('bw-mode');
        document.getElementById('btn-color').classList.add('active');
        document.getElementById('btn-bw').classList.remove('active');
      }
    }

    function toggleCouplets() {
      showCouplets = !showCouplets;
      const layout = document.getElementById('scroll-body-layout');
      const btn = document.getElementById('btn-couplet');
      if (showCouplets) {
        layout.classList.remove('no-couplets');
        btn.classList.add('active');
      } else {
        layout.classList.add('no-couplets');
        btn.classList.remove('active');
      }
    }

    setRegionTheme('${g}');
  <\/script>
</body>
</html>`,r=document.createElement("div");r.id="lichviet-a4-modal-overlay",r.style.cssText=`
    position: fixed;
    inset: 0;
    z-index: 99990;
    background: #1C100B;
    display: flex;
    flex-direction: column;
  `;const a=()=>{window.removeEventListener("message",T),r.parentNode&&r.remove();const d=window;d.__popBackHandler&&d.__popBackHandler("a4-prayer-modal")},u=()=>{G({title:n.title,categoryBadge:n.categoryLabel,solarDateStr:n.params.solarDateStr,lunarDateStr:`${n.params.lunar.day}/${n.params.lunar.month} Âm lịch`,canChiStr:`Năm ${n.params.lunar.yearCanChi} - Ngày ${n.params.lunar.dayCanChi}`,ownerInfo:n.params.ownerName?`Tín chủ: ${n.params.ownerName} (${n.params.ownerBirthYear})`:`Tuổi gia chủ: ${n.params.ownerBirthYear} (${i.full})`,offerings:n.offerings,ritualRule:n.ritualRule,bodyText:n.bodyText})},y=()=>{var B,w,N,H;const d=window.LichVietNativeBridge,E=((w=(B=l.contentDocument)==null?void 0:B.documentElement)==null?void 0:w.outerHTML)||c;if(d!=null&&d.printHtmlDocument){d.printHtmlDocument(E,n.title||"So-Van-Khan-A4");return}try{(N=l.contentWindow)==null||N.focus(),(H=l.contentWindow)==null||H.print()}catch{window.print()}},T=d=>{d.data==="CLOSE_A4_MODAL"?a():d.data==="SHARE_A4_CARD"?u():d.data==="PRINT_A4_MODAL"&&y()};window.addEventListener("message",T);const o=window;o.__pushBackHandler&&o.__pushBackHandler("a4-prayer-modal",()=>(a(),!0));const f=document.createElement("div");f.style.cssText=`
    background: linear-gradient(90deg, #4A0707 0%, #7F1D1D 50%, #4A0707 100%);
    border-bottom: 2px solid #F59E0B;
    padding: 10px 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-shrink: 0;
    font-family: system-ui, -apple-system, sans-serif;
  `;const m=document.createElement("button");m.type="button",m.innerHTML="⬅ QUAY LẠI VĂN KHẤN",m.style.cssText=`
    background: linear-gradient(180deg, #FEF08A 0%, #F59E0B 100%);
    color: #1C140D;
    border: 2px solid #FFFFFF;
    border-radius: 10px;
    padding: 8px 14px;
    font-size: 13.5px;
    font-weight: 900;
    cursor: pointer;
    box-shadow: 0 2px 8px rgba(0,0,0,0.35);
  `,m.onclick=a;const C=document.createElement("div");C.style.cssText="display: flex; gap: 8px; align-items: center;";const p=document.createElement("button");p.type="button",p.innerHTML="📤 Chia Sẻ Ảnh Zalo",p.style.cssText=`
    background: rgba(254, 240, 138, 0.16);
    color: #FEF08A;
    border: 1.5px solid #FBBF24;
    border-radius: 10px;
    padding: 8px 12px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
  `,p.onclick=u,C.appendChild(p),f.appendChild(m),f.appendChild(C);const l=document.createElement("iframe");l.title=n.title,l.style.cssText="flex: 1; width: 100%; border: none; background: #E9DEC7;",l.srcdoc=c,r.appendChild(f),r.appendChild(l),document.body.appendChild(r)}function I(n,h){const i=n.generateBody(h),e=n.offeringsByRegion[h.mien]||n.offeringsByRegion.bac;A({title:n.title,categoryLabel:n.categoryBadge,bodyText:i,offerings:e,ritualRule:`${n.incenseCount}. ${n.bowRule}`,params:h})}export{P as R,K as V,F as W,v as a,G as b,x as g,V as i,I as o,A as r,q as s};
