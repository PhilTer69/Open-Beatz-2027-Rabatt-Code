(() => {
  const calculator = document.querySelector('[data-calculator]');
  if (!calculator) return;

  const inputs = calculator.querySelector('fieldset');
  const category = calculator.querySelector('#calc-category');
  const price = calculator.querySelector('#calc-price');
  const fee = calculator.querySelector('#calc-fee');
  const quantity = calculator.querySelector('#calc-quantity');
  const ticketEligible = calculator.querySelector('#calc-ticket-eligible');
  const feeEligible = calculator.querySelector('#calc-fee-eligible');
  const message = calculator.querySelector('#calc-error');
  const outputs = calculator.querySelectorAll('[data-amount]');
  const currency = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' });

  function parseCents(value, allowEmpty = false) {
    const normalized = value.trim();
    if (allowEmpty && !normalized) return 0;
    const match = /^(\d{1,5})(?:[,.](\d{1,2}))?$/.exec(normalized);
    return match ? Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0')) : null;
  }

  function calculate() {
    const ticketCents = parseCents(price.value);
    const feeCents = parseCents(fee.value, true);
    const count = quantity.valueAsNumber;
    const validCount = quantity.validity.valid && Number.isInteger(count);
    price.setAttribute('aria-invalid', String(ticketCents === null));
    fee.setAttribute('aria-invalid', String(feeCents === null));
    quantity.setAttribute('aria-invalid', String(!validCount));

    if (ticketCents === null || feeCents === null || !validCount) {
      message.textContent = ticketCents === null
        ? 'Trage einen Ticketpreis in Euro ein, zum Beispiel 189,00.'
        : feeCents === null
          ? 'Trage die Gebühr in Euro ein, zum Beispiel 6,90.'
          : `Wähle eine ganze Ticketanzahl zwischen ${quantity.min} und 999.`;
      message.hidden = false;
      outputs.forEach(output => { output.textContent = '–'; });
      return;
    }

    message.hidden = true;
    const regular = (ticketCents + feeCents) * count;
    const eligible = ((ticketEligible.checked ? ticketCents : 0) +
      (ticketEligible.checked && feeEligible.checked ? feeCents : 0)) * count;
    const discount = Math.round(eligible / 10);
    const amounts = { regular, discount: discount > 0 ? -discount : 0, reduced: regular - discount, average: Math.round((regular - discount) / count) };

    outputs.forEach(output => {
      output.textContent = currency.format(amounts[output.dataset.amount] / 100);
    });
  }

  function setCategory() {
    const option = category.selectedOptions[0];
    price.value = option.dataset.price ?? '';
    fee.value = option.dataset.fee ?? '';
    quantity.min = option.dataset.minQuantity ?? '1';
    if (quantity.valueAsNumber < Number(quantity.min)) quantity.value = quantity.min;
    ticketEligible.checked = option.dataset.eligible === 'true';
    feeEligible.checked = option.dataset.feeEligible === 'true';
    feeEligible.disabled = !ticketEligible.checked;
    calculate();
  }

  calculator.addEventListener('input', event => {
    if (event.target === category) {
      setCategory();
      return;
    }
    if (event.target === price || event.target === fee) feeEligible.checked = false;
    if (event.target === ticketEligible) {
      if (!ticketEligible.checked) feeEligible.checked = false;
      feeEligible.disabled = !ticketEligible.checked;
    }
    calculate();
  });

  inputs.disabled = false;
  calculate();
})();
