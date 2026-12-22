// سويجو — كتالوج PDF (يُولَّد بالمتصفح من بيانات js/products.js)
(function(){
'use strict';
// -- PDF Catalog (Canvas 2D API) --
function createPageCanvas(w, h, scale){
    const c = document.createElement('canvas');
    c.width = w * scale;
    c.height = h * scale;
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    return { canvas: c, ctx };
}

function roundRect(ctx, x, y, w, h, r){
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function fillBg(ctx, w, h){
    ctx.fillStyle = '#eef1ee';
    ctx.fillRect(0, 0, w, h);
}

function drawTextRTL(ctx, text, x, y, font, color, align){
    ctx.save();
    ctx.direction = 'rtl';
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y);
    ctx.restore();
}

function wrapTextRTL(ctx, text, x, y, maxW, lineH, font, color){
    ctx.save();
    ctx.direction = 'rtl';
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for(let i = 0; i < words.length; i++){
        const test = line ? line + ' ' + words[i] : words[i];
        if(ctx.measureText(test).width > maxW && line){
            ctx.fillText(line, x, cy);
            line = words[i];
            cy += lineH;
        } else {
            line = test;
        }
    }
    if(line) ctx.fillText(line, x, cy);
    ctx.restore();
    return cy + lineH;
}

function loadImageAsync(src){
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
        // Timeout safety
        setTimeout(() => resolve(null), 5000);
    });
}

async function generateCatalog(){
    if(!window.jspdf || !window.jspdf.jsPDF){
        alert('مكتبة PDF لم تُحمّل بعد، يرجى الانتظار ثم المحاولة مرة أخرى.');
        return;
    }

    const btn = document.getElementById('download-catalog');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'يجهّز الكتالوج…';
    btn.disabled = true;

    try {
    const PW = 794, PH = 1123, SC = 2;
    const F = "'VIP Hala', 'Readex Pro', 'Segoe UI', Tahoma, Arial, sans-serif";
    if(document.fonts && document.fonts.ready) await document.fonts.ready;
    const CATS = Object.fromEntries(window.SWICHO.categories.map(c => [c.id, c.name]));
    const products = window.SWICHO.products.map(p => ({
        name: p.name, price: p.price,
        price10: Math.round(p.price * 0.9), price20: Math.round(p.price * 0.8),
        desc: p.desc, category: CATS[p.cat] || '',
        soldOut: p.stock === 'out',
        imgSrc: new URL(p.img, location.href).href
    }));
    const imgMap = {};
    for(const p of products){ if(!(p.imgSrc in imgMap)) imgMap[p.imgSrc] = await loadImageAsync(p.imgSrc); }

    const canvases = [];

    // ---- COVER PAGE ----
    {
        const { canvas, ctx } = createPageCanvas(PW, PH, SC);
        fillBg(ctx, PW, PH);
        // Top line
        ctx.fillStyle = '#17221e';
        roundRect(ctx, 30, 30, PW - 60, 5, 3);
        ctx.fill();
        // Brand
        drawTextRTL(ctx, 'سويجو', PW/2, PH/2 - 80, `bold 72px ${F}`, '#17221e');
        drawTextRTL(ctx, 'Smart Home Solutions', PW/2, PH/2 - 20, `22px ${F}`, '#1c8ad6');
        drawTextRTL(ctx, 'كتالوج المنتجات', PW/2, PH/2 + 50, `bold 30px ${F}`, '#33423c');
        const dateStr = new Date().toLocaleDateString('ar-IQ', { year:'numeric', month:'long' });
        drawTextRTL(ctx, dateStr, PW/2, PH/2 + 95, `18px ${F}`, '#4a5751');
        // Bottom line
        ctx.fillStyle = '#17221e';
        roundRect(ctx, 30, PH - 65, PW - 60, 5, 3);
        ctx.fill();
        drawTextRTL(ctx, 'wa.me/9647774823205  |  @swi.cho', PW/2, PH - 35, `14px ${F}`, '#4a5751');
        canvases.push(canvas);
    }

    // ---- PRODUCT PAGES (4 per page, 2x2) ----
    const PER_PAGE = 4;
    const totalProdPages = Math.ceil(products.length / PER_PAGE);
    const totalPages = totalProdPages + 3; // cover + products + discount + back

    for(let pg = 0; pg < totalProdPages; pg++){
        const { canvas, ctx } = createPageCanvas(PW, PH, SC);
        fillBg(ctx, PW, PH);

        // Header bar
        ctx.fillStyle = '#17221e';
        ctx.fillRect(0, 0, PW, 40);
        drawTextRTL(ctx, 'سويجو — كتالوج المنتجات', PW/2, 20, `bold 14px ${F}`, '#ffffff');

        const pageProds = products.slice(pg * PER_PAGE, (pg + 1) * PER_PAGE);
        const cardW = 360, cardH = 480;
        const gapX = 30, gapY = 24;
        const startX = (PW - 2 * cardW - gapX) / 2;
        const startY = 60;

        for(let i = 0; i < pageProds.length; i++){
            const p = pageProds[i];
            const col = i % 2, row = Math.floor(i / 2);
            const cx = startX + col * (cardW + gapX);
            const cy = startY + row * (cardH + gapY);

            // Card background
            ctx.fillStyle = '#ffffff';
            roundRect(ctx, cx, cy, cardW, cardH, 16);
            ctx.fill();
            ctx.strokeStyle = '#d5dde1';
            ctx.lineWidth = 1;
            roundRect(ctx, cx, cy, cardW, cardH, 16);
            ctx.stroke();

            // Image area
            const imgAreaH = 190;
            const img = imgMap[p.imgSrc];
            if(img){
                const maxImgW = cardW - 40, maxImgH = imgAreaH - 20;
                let iw = img.naturalWidth, ih = img.naturalHeight;
                const ratio = Math.min(maxImgW / iw, maxImgH / ih, 1);
                iw *= ratio; ih *= ratio;
                const ix = cx + (cardW - iw) / 2;
                const iy = cy + (imgAreaH - ih) / 2;
                ctx.drawImage(img, ix, iy, iw, ih);
            }

            // Text area
            let ty = cy + imgAreaH + 10;
            const textX = cx + cardW - 16; // RTL right-aligned
            const textMaxW = cardW - 32;

            // Category badge
            if(p.category){
                ctx.save();
                const catFont = `12px ${F}`;
                ctx.font = catFont;
                ctx.direction = 'rtl';
                const cw = ctx.measureText(p.category).width + 20;
                ctx.fillStyle = 'rgba(108,92,231,0.2)';
                roundRect(ctx, cx + cardW - 16 - cw, ty - 2, cw, 22, 11);
                ctx.fill();
                ctx.fillStyle = '#1c8ad6';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'top';
                ctx.fillText(p.category, textX - 10, ty + 2);
                ctx.restore();
                ty += 28;
            }

            // Product name
            ty = wrapTextRTL(ctx, p.name, textX, ty, textMaxW, 26, `bold 18px ${F}`, '#17221e');
            ty += 4;

            // Price
            const priceText = p.price.toLocaleString('en-US') + ' د.ع';
            drawTextRTL(ctx, priceText, textX, ty + 8, `bold 18px ${F}`, '#2c7a4f', 'right');
            ty += 30;

            if(p.soldOut){
                ctx.save();
                const soldText = 'نفدت الكمية';
                ctx.font = `bold 12px ${F}`;
                ctx.direction = 'rtl';
                const soldW = ctx.measureText(soldText).width + 18;
                ctx.fillStyle = 'rgba(214,48,49,0.18)';
                roundRect(ctx, textX - soldW, ty, soldW, 22, 8);
                ctx.fill();
                ctx.fillStyle = '#b8432f';
                ctx.textAlign = 'right';
                ctx.textBaseline = 'top';
                ctx.fillText(soldText, textX - 9, ty + 4);
                ctx.restore();
                ty += 28;
            }

            // Discount badges
            ctx.save();
            ctx.direction = 'rtl';
            ctx.textBaseline = 'top';
            ctx.textAlign = 'right';

            // 10% badge
            const t10 = '١٠+ قطع: ' + p.price10.toLocaleString('en-US') + ' د.ع (-10%)';
            ctx.font = `12px ${F}`;
            const w10 = ctx.measureText(t10).width + 16;
            ctx.fillStyle = 'rgba(108,92,231,0.15)';
            roundRect(ctx, textX - w10, ty, w10, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#1c8ad6';
            ctx.fillText(t10, textX - 8, ty + 4);
            ty += 26;

            // 20% badge
            const t20 = '٢٠+ قطعة: ' + p.price20.toLocaleString('en-US') + ' د.ع (-20%)';
            const w20 = ctx.measureText(t20).width + 16;
            ctx.fillStyle = 'rgba(255,180,80,0.12)';
            roundRect(ctx, textX - w20, ty, w20, 22, 8);
            ctx.fill();
            ctx.fillStyle = '#9a6a00';
            ctx.fillText(t20, textX - 8, ty + 4);
            ctx.restore();
            ty += 28;

            // Description
            if(p.desc){
                wrapTextRTL(ctx, p.desc, textX, ty, textMaxW, 18, `12px ${F}`, '#4a5751');
            }
        }

        // Footer
        const pageNum = `${pg + 2} / ${totalPages}`;
        drawTextRTL(ctx, pageNum, PW/2, PH - 16, `12px ${F}`, '#6b7570');
        canvases.push(canvas);
    }

    // ---- DISCOUNT PAGE ----
    {
        const { canvas, ctx } = createPageCanvas(PW, PH, SC);
        fillBg(ctx, PW, PH);

        // Header
        ctx.fillStyle = '#17221e';
        ctx.fillRect(0, 0, PW, 40);
        drawTextRTL(ctx, 'سويجو — خصومات الجملة', PW/2, 20, `bold 14px ${F}`, '#ffffff');

        drawTextRTL(ctx, 'خصومات الجملة', PW/2, 180, `bold 36px ${F}`, '#17221e');

        // 10% box
        const bw = 500, bh = 120;
        const bx = (PW - bw) / 2;
        ctx.strokeStyle = '#17221e';
        ctx.lineWidth = 2;
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, bx, 260, bw, bh, 16);
        ctx.fill();
        roundRect(ctx, bx, 260, bw, bh, 16);
        ctx.stroke();
        drawTextRTL(ctx, 'خصم 10%', PW/2, 300, `bold 36px ${F}`, '#1c8ad6');
        drawTextRTL(ctx, 'عند شراء ١٠ قطع أو أكثر من أي منتج', PW/2, 345, `18px ${F}`, '#33423c');

        // 20% box
        ctx.strokeStyle = '#9a6a00';
        ctx.fillStyle = '#ffffff';
        roundRect(ctx, bx, 430, bw, bh, 16);
        ctx.fill();
        roundRect(ctx, bx, 430, bw, bh, 16);
        ctx.stroke();
        drawTextRTL(ctx, 'خصم 20% (الحد الأقصى)', PW/2, 470, `bold 36px ${F}`, '#9a6a00');
        drawTextRTL(ctx, 'عند شراء ٢٠ قطعة أو أكثر من أي منتج', PW/2, 515, `18px ${F}`, '#33423c');

        drawTextRTL(ctx, 'للطلب بالجملة تواصل معنا عبر واتساب أو فيسبوك', PW/2, 610, `16px ${F}`, '#4a5751');
        drawTextRTL(ctx, 'wa.me/9647774823205', PW/2, 645, `16px ${F}`, '#1c8ad6');
        drawTextRTL(ctx, 'facebook.com/61565971287315', PW/2, 680, `15px ${F}`, '#1c8ad6');

        const discPageNum = `${totalProdPages + 2} / ${totalPages}`;
        drawTextRTL(ctx, discPageNum, PW/2, PH - 16, `12px ${F}`, '#6b7570');
        canvases.push(canvas);
    }

    // ---- BACK COVER ----
    {
        const { canvas, ctx } = createPageCanvas(PW, PH, SC);
        fillBg(ctx, PW, PH);

        ctx.fillStyle = '#17221e';
        roundRect(ctx, PW/2 - 60, PH/2 - 120, 120, 4, 2);
        ctx.fill();

        drawTextRTL(ctx, 'سويجو', PW/2, PH/2 - 70, `bold 48px ${F}`, '#17221e');
        drawTextRTL(ctx, 'Smart Home Solutions', PW/2, PH/2 - 25, `18px ${F}`, '#1c8ad6');

        drawTextRTL(ctx, 'واتساب: 3205 482 777 964+', PW/2, PH/2 + 45, `16px ${F}`, '#33423c');
        drawTextRTL(ctx, 'انستغرام: @swi.cho', PW/2, PH/2 + 80, `16px ${F}`, '#33423c');
        drawTextRTL(ctx, 'فيسبوك: facebook.com/61565971287315', PW/2, PH/2 + 115, `15px ${F}`, '#1c8ad6');
        drawTextRTL(ctx, 'Alexa  |  Google Home  |  Smart Life', PW/2, PH/2 + 160, `14px ${F}`, '#4a5751');
        canvases.push(canvas);
    }

    // ---- BUILD PDF ----
    // Small delay to let browser process
    await new Promise(r => setTimeout(r, 100));
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    for(let idx = 0; idx < canvases.length; idx++){
        if(idx > 0) doc.addPage();
        try {
            const imgData = canvases[idx].toDataURL('image/jpeg', 0.85);
            doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        } catch(e) {
            console.warn('Page ' + idx + ' failed:', e);
        }
        // Free memory
        canvases[idx] = null;
    }

    doc.save('Swicho-Catalog.pdf');
    btn.innerHTML = originalText;
    btn.disabled = false;

    } catch(err) {
        console.error('Catalog error:', err);
        alert('حدث خطأ أثناء إنشاء الكتالوج: ' + err.message);
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}


document.getElementById('download-catalog')?.addEventListener('click', generateCatalog);
})();
