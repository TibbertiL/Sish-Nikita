async function fetchWeather(){
  const el = document.getElementById('weather-widget');
  if(!el) return;
  const url = 'https://api.open-meteo.com/v1/forecast?latitude=55.75&longitude=37.61&current_weather=true';
  try{
    const resp = await fetch(url);
    if(!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const cur = data.current_weather;
    if(!cur) throw new Error('Нет текущих данных');
    el.innerHTML = `
      <h3>Погода в Москве</h3>
      <p>Температура: <strong>${cur.temperature}°C</strong></p>
      <p>Ветер: <strong>${cur.windspeed} m/s</strong></p>
      <p>Время (UTC): <strong>${cur.time}</strong></p>
    `;
  }catch(err){
    el.innerHTML = `<p>Не удалось загрузить данные: ${err.message}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  fetchWeather();
});

