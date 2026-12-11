const form = document.getElementById('feedback');
const range = document.getElementById('mood');
const output = document.getElementById('urgency');
const result = document.getElementById('result');

range.addEventListener('input', () => output.value = range.value);

form.addEventListener('submit', event => {
  event.preventDefault();
  result.textContent = 'Форма заполнена корректно! Это демонстрация: сообщение не отправлено.';
});

form.addEventListener('reset', () => {
  output.value = '3';
  result.textContent = '';
});
