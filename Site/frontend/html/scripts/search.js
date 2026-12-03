const input = document.getElementById('search_clickzone');
const clearBtn = document.querySelector('.search_clear');

if (input && clearBtn) {
  function syncClearButton() {
    clearBtn.hidden = input.value.length === 0;
  }

  input.addEventListener('input', syncClearButton);
  input.addEventListener('search', syncClearButton);

  clearBtn.addEventListener('click', () => {
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });

  syncClearButton();
}