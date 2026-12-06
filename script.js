document.addEventListener('DOMContentLoaded', () => {
    // 1. إدارة القوائم المنسدلة المخصصة
    const customSelects = document.querySelectorAll('.custom-select');

    function setCustomSelectValue(targetId, value) {
        const hiddenInput = document.getElementById(targetId);
        const selectContainer = document.querySelector(`.custom-select[data-target="${targetId}"]`);
        if (!hiddenInput || !selectContainer) return;

        hiddenInput.value = value;
        const valueSpan = selectContainer.querySelector('.cs-value');
        if (valueSpan) valueSpan.textContent = value;

        const options = selectContainer.querySelectorAll('.cs-option');
        let matched = false;
        options.forEach(opt => {
            const isMatch = opt.dataset.value === value;
            opt.classList.toggle('selected', isMatch);
            if (isMatch) matched = true;
        });

        if (!matched) {
            options.forEach(opt => opt.classList.remove('selected'));
        }
    }

    customSelects.forEach(select => {
        const trigger = select.querySelector('.cs-trigger');
        const options = select.querySelectorAll('.cs-option');
        const targetId = select.dataset.target;

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = select.classList.contains('open');

            customSelects.forEach(other => {
                other.classList.remove('open');
                other.querySelector('.cs-trigger').setAttribute('aria-expanded', 'false');
            });

            if (!isOpen) {
                select.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
            }
        });

        options.forEach(option => {
            option.addEventListener('click', (e) => {
                e.stopPropagation();
                setCustomSelectValue(targetId, option.dataset.value);
                select.classList.remove('open');
                trigger.setAttribute('aria-expanded', 'false');
            });
        });
    });

    document.addEventListener('click', () => {
        customSelects.forEach(select => {
            select.classList.remove('open');
            select.querySelector('.cs-trigger').setAttribute('aria-expanded', 'false');
        });
    });

    // 2. إضافة "مكتشف الذوق التفاعلي" داخل قسم الأكثر طلباً بشكل ديناميكي
    const bestSellerSection = document.getElementById('BestSeller');
    if (bestSellerSection && !document.getElementById('TasteMatcher')) {
        const matcherBox = document.createElement('div');
        matcherBox.id = 'TasteMatcher';
        matcherBox.className = 'tm-box';
        matcherBox.innerHTML = `
            <div class="tm-head">
                <span class="tm-badge">لمسة ذكية</span>
                <h3>محتار وش تطلب؟ خلنا نرشح لك</h3>
            </div>
            <div class="tm-controls">
                <div class="tm-group">
                    <span>المزاج:</span>
                    <button type="button" class="tm-btn active" data-mood="cheese">جبن وكريمي 🧀</button>
                    <button type="button" class="tm-btn" data-mood="crunchy">قرمشة ولذة 🔥</button>
                    <button type="button" class="tm-btn" data-mood="classic">كلاسيك هادئ ✨</button>
                </div>
                <div class="tm-group">
                    <span>الجلسة:</span>
                    <button type="button" class="tm-btn active" data-size="8 قطع (38 ر.س)">فردي (8 قطع)</button>
                    <button type="button" class="tm-btn" data-size="16 قطعة (76 ر.س)">مشاركة (16 قطعة)</button>
                    <button type="button" class="tm-btn" data-size="بوكس وسط (30 قطعة + 5 صوصات - 140 ر.س)">جمعة (بوكس 30)</button>
                </div>
            </div>
            <div class="tm-result">
                <p id="tmSuggestionText">الترشيح المناسب لك: <strong>تشيزي دجاج</strong> — 8 قطع (38 ر.س)</p>
                <button type="button" id="tmApplyBtn" class="tm-apply">عبّئ طلبي تلقائياً</button>
            </div>
        `;
        bestSellerSection.appendChild(matcherBox);

        const recommendations = {
            cheese: {
                item: 'تشيزي دجاج',
                note: 'دجاج طري مع جبن غني يخليك تعيد التجربة.'
            },
            crunchy: {
                item: 'كرانشي روبيان',
                note: 'قرمشة واضحة من أول قضمة مع نكهة روبيان متوازنة.'
            },
            classic: {
                item: 'كلاسيك دجاج',
                note: 'نكهة بسيطة ومريحة بعيدة عن أي تعقيد.'
            }
        };

        let currentMood = 'cheese';
        let currentSize = '8 قطع (38 ر.س)';

        const moodButtons = matcherBox.querySelectorAll('[data-mood]');
        const sizeButtons = matcherBox.querySelectorAll('[data-size]');
        const suggestionText = document.getElementById('tmSuggestionText');
        const applyBtn = document.getElementById('tmApplyBtn');

        function updateSuggestion() {
            const rec = recommendations[currentMood];
            suggestionText.innerHTML = `الترشيح المناسب لك: <strong>${rec.item}</strong> (${currentSize}) — ${rec.note}`;
        }

        moodButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                moodButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMood = btn.dataset.mood;
                updateSuggestion();
            });
        });

        sizeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                sizeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentSize = btn.dataset.size;
                updateSuggestion();
            });
        });

        applyBtn.addEventListener('click', () => {
            const rec = recommendations[currentMood];
            setCustomSelectValue('itemSelect', rec.item);

            if (currentSize.startsWith('بوكس')) {
                setCustomSelectValue('itemSelect', currentSize);
                setCustomSelectValue('sizeSelect', 'بوكس جاهز (حسب الاختيار أعلاه)');
            } else {
                setCustomSelectValue('sizeSelect', currentSize);
            }

            const orderSec = document.getElementById('OrderSection');
            if (orderSec) orderSec.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // 3. تمييز رابط التنقل النشط أثناء التمرير
    const navLinks = document.querySelectorAll('header nav a[href^="#"]');
    const sections = Array.from(navLinks)
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + 140;
        let activeId = '';

        sections.forEach(sec => {
            if (sec.offsetTop <= scrollPos) {
                activeId = '#' + sec.id;
            }
        });

        navLinks.forEach(link => {
            link.classList.toggle('nav-active', link.getAttribute('href') === activeId);
        });
    }, { passive: true });

    // 4. إرسال الطلب عبر واتساب
    const orderForm = document.getElementById('whatsappOrderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const phone = '966552529886';
            const name = document.getElementById('custName').value.trim();
            const item = document.getElementById('itemSelect').value;
            const size = document.getElementById('sizeSelect').value;
            const delivery = document.getElementById('deliveryType').value;
            const extras = document.getElementById('extrasInput').value.trim() || 'لا يوجد';
            const notes = document.getElementById('notesInput').value.trim() || 'لا يوجد';

            if (!item) {
                alert('فضلاً اختر الصنف أو البوكس أولاً');
                return;
            }

            const message =
                `السلام عليكم، طلب جديد من متجرك Sushi 4 Sushi 🍣\n\n` +
                `• الاسم: ${name}\n` +
                `• الصنف: ${item}\n` +
                `• الحجم / الكمية: ${size}\n` +
                `• الاستلام: ${delivery}\n` +
                `• الإضافات: ${extras}\n` +
                `• الملاحظات / الموعد: ${notes}`;

            const whatsappURL = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
            window.open(whatsappURL, '_blank');
        });
    }
});
