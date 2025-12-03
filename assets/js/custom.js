document.addEventListener('DOMContentLoaded', function () {
    function $(id) { return document.getElementById(id); }

    const form = $('myForm');
    if (!form) return;

    const Firstname = $('Firstname');
    const Lastname = $('Lastname');
    const email = $('email');
    const phone = $('phone');
    const address = $('address');
    const overallSatisfaction = $('overallSatisfaction');
    const recommendationLikelihood = $('recommendationLikelihood');
    const customerSupportSatisfaction = $('customerSupportSatisfaction');

    function isNotEmpty(v) { return v !== null && String(v).trim() !== ''; }
    function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim()); }
    function isLettersOnly(v) { return /^[\p{L} ]+$/u.test(String(v || '').trim()); }
    function isSliderValid(v) { const n = Number(v); return !Number.isNaN(n) && n >= 1 && n <= 10; }

    function showError(el, message) {
        if (!el) return;
        el.classList.add('is-invalid');
        let span = el.parentNode.querySelector('.error');
        if (!span) {
            span = document.createElement('span');
            span.className = 'error';
            el.parentNode.appendChild(span);
        }
        span.textContent = message;
        span.classList.add('text-danger');
    }

    function clearError(el) {
        if (!el) return;
        el.classList.remove('is-invalid');
        const span = el.parentNode.querySelector('.error');
        if (span) { span.textContent = ''; span.classList.remove('text-danger'); }
    }

    function validateFirstname() {
        if (!Firstname) return true;
        const v = Firstname.value;
        if (!isNotEmpty(v)) { showError(Firstname, 'Vardas negali būti tuščias'); return false; }
        if (!isLettersOnly(v)) { showError(Firstname, 'Varde turi būti tik raidės'); return false; }
        clearError(Firstname); return true;
    }

    function validateLastname() {
        if (!Lastname) return true;
        const v = Lastname.value;
        if (!isNotEmpty(v)) { showError(Lastname, 'Pavardė negali būti tuščia'); return false; }
        if (!isLettersOnly(v)) { showError(Lastname, 'Pavardėje turi būti tik raidės'); return false; }
        clearError(Lastname); return true;
    }

    function validateEmail() {
        if (!email) return true;
        const v = email.value;
        if (!isNotEmpty(v)) { showError(email, 'El. pašto laukas negali būti tuščias'); return false; }
        if (!isEmail(v)) { showError(email, 'Neteisingas el. pašto formatas'); return false; }
        clearError(email); return true;
    }

    function validateAddress() {
        if (!address) return true;
        const v = address.value;
        if (!isNotEmpty(v)) { showError(address, 'Adresas negali būti tuščias'); return false; }
        clearError(address); return true;
    }

    function validateSlider(el) {
        if (!el) return true;
        const v = el.value;
        if (!isSliderValid(v)) { showError(el, 'Pasirinkite reikšmę nuo 1 iki 10'); return false; }
        clearError(el); return true;
    }

    const PHONE_PREFIX = '+370 6';
    const PREFIX_LEN = PHONE_PREFIX.length;

    function extractDigits(s){ return String(s||'').replace(/\D/g,''); }

    function formatWithLockedPrefix(raw){
        const digits = extractDigits(raw);
        let local = digits;
        if (digits.startsWith('370')) local = digits.slice(3);
        else if (digits.startsWith('00370')) local = digits.slice(5);
        else if (digits.startsWith('8')) local = digits.slice(1);
        local = local.slice(0,8);
        if (local.length === 0) return PHONE_PREFIX;
        let tail = local;
        if (tail.startsWith('6')) tail = tail.slice(1);
        tail = tail.slice(0,7);
        if (tail.length === 0) return PHONE_PREFIX;
        const partA = tail.slice(0,2);
        const partB = tail.slice(2);
        return PHONE_PREFIX + partA + (partB ? ' ' + partB : '');
    }

    function isValidLithuanianPhone(formatted){
        const digits = extractDigits(formatted);
        if (digits.length !== 11) return false;
        if (!digits.startsWith('370')) return false;
        const local = digits.slice(3);
        if (local.length !== 8) return false;
        if (!local.startsWith('6')) return false;
        return true;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    function allValid(){
        const namesOk = validateFirstname() && validateLastname();
        const emailOk = validateEmail();
        const addressOk = validateAddress();
        const slidersOk = validateSlider(overallSatisfaction) && validateSlider(recommendationLikelihood) && validateSlider(customerSupportSatisfaction);
        const phoneOk = phone ? isValidLithuanianPhone(phone.value) : true;
        return namesOk && emailOk && addressOk && slidersOk && phoneOk;
    }

    function toggleSubmit(){ if (submitBtn) submitBtn.disabled = !allValid(); }

    if (Firstname) Firstname.addEventListener('input', function(){ validateFirstname(); toggleSubmit(); });
    if (Lastname) Lastname.addEventListener('input', function(){ validateLastname(); toggleSubmit(); });
    if (email) email.addEventListener('input', function(){ validateEmail(); toggleSubmit(); });
    if (address) address.addEventListener('input', function(){ validateAddress(); toggleSubmit(); });
    if (overallSatisfaction) overallSatisfaction.addEventListener('input', function () { validateSlider(overallSatisfaction); toggleSubmit(); });
    if (recommendationLikelihood) recommendationLikelihood.addEventListener('input', function () { validateSlider(recommendationLikelihood); toggleSubmit(); });
    if (customerSupportSatisfaction) customerSupportSatisfaction.addEventListener('input', function () { validateSlider(customerSupportSatisfaction); toggleSubmit(); });

    if (phone){
        phone.addEventListener('input', function(e){
            const old = phone.value;
            let formatted = formatWithLockedPrefix(old);
            if (!formatted.startsWith(PHONE_PREFIX)) formatted = PHONE_PREFIX + formatted.slice(PHONE_PREFIX.length);
            phone.value = formatted;
            if (!isValidLithuanianPhone(formatted)){
                showError(phone, 'Telefono formatas turi būti +370 6xx xxxxx');
            } else {
                clearError(phone);
            }
            toggleSubmit();
        });

        phone.addEventListener('keydown', function(e){
            const allowedNav = ['Backspace','ArrowLeft','ArrowRight','Delete','Tab','Home','End'];
            if (allowedNav.indexOf(e.key) !== -1) {
                const selStart = phone.selectionStart;
                const selEnd = phone.selectionEnd;
                if ((e.key === 'Backspace' && selStart <= PREFIX_LEN) || (e.key === 'Delete' && selStart < PREFIX_LEN)) {
                    e.preventDefault();
                    return;
                }
                if (selStart < PREFIX_LEN && selEnd > 0) {
                    e.preventDefault();
                    return;
                }
                return;
            }
            if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a')) return;
            if (/\d/.test(e.key)) {
                const digits = extractDigits(phone.value);
                if (digits.length >= 11) {
                    e.preventDefault();
                }
                return;
            }
            e.preventDefault();
        });

        phone.addEventListener('focus', function(e){
            setTimeout(function(){
                try { if (phone.selectionStart < PREFIX_LEN) phone.setSelectionRange(PREFIX_LEN, PREFIX_LEN); } catch (err) {}
            },0);
        });

        phone.addEventListener('paste', function(e){
            e.preventDefault();
            const text = (e.clipboardData || window.clipboardData).getData('text') || '';
            const digits = extractDigits(text);
            let formatted = formatWithLockedPrefix(digits);
            if (!formatted.startsWith(PHONE_PREFIX)) formatted = PHONE_PREFIX + formatted.slice(PHONE_PREFIX.length);
            phone.value = formatted;
            const ev = new Event('input', { bubbles: true });
            phone.dispatchEvent(ev);
            toggleSubmit();
        });
    }

        form.addEventListener('submit', function(event) {
            event.preventDefault();
            if (!allValid()) {
            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) firstInvalid.focus();
            toggleSubmit();
            return;
            }

            const data = {
                firstName: Firstname ? Firstname.value : '',
                lastName: Lastname ? Lastname.value : '',
                email: email ? email.value : '',
                phone: phone ? phone.value : '',
                address: address ? address.value : '',
                overallSatisfaction: overallSatisfaction ? overallSatisfaction.value : '',
                recommendationLikelihood: recommendationLikelihood ? recommendationLikelihood.value : '',
                customerSupportSatisfaction: customerSupportSatisfaction ? customerSupportSatisfaction.value : ''
            };

            console.log(data);

            const outputDiv = document.getElementById('output');
            if (outputDiv) {
            outputDiv.innerHTML = `
                <p>firstName: ${data.firstName}</p>
                <p>lastName: ${data.lastName}</p>
                <p>email: ${data.email}</p>
                <p>phone: ${data.phone}</p>
                <p>address: ${data.address}</p>
                <p>overallSatisfaction: ${data.overallSatisfaction}</p>
                <p>recommendationLikelihood: ${data.recommendationLikelihood}</p>
                <p>customerSupportSatisfaction: ${data.customerSupportSatisfaction}</p>
                <p>${data.firstName} ${data.lastName}: ${((parseFloat(data.overallSatisfaction) || 0) + (parseFloat(data.recommendationLikelihood) || 0) + (parseFloat(data.customerSupportSatisfaction) || 0)) / 3}/10</p>
                <div class="alert alert-success mt-3">
                    Duomenys sėkmingai išsiųsti!
                </div>
                `;
            }
        });
});