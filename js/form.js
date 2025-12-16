function validateEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

document.addEventListener('DOMContentLoaded', ()=>{
  const form = document.getElementById('contact-form');
  if(!form) return;
  const status = document.getElementById('form-status');
  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    if(!name){ status.textContent='Введите имя.'; status.style.color='red'; return }
    if(!validateEmail(email)){ status.textContent='Введите корректный email.'; status.style.color='red'; return }
    status.textContent='Отправка...'; status.style.color='black';
    setTimeout(()=>{
      status.textContent='Сообщение отправлено. Спасибо!'; status.style.color='green';
      form.reset();
    },500);
  });
});

