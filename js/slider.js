class Slider{
  constructor(selector, options={}){
    this.el = document.querySelector(selector);
    if(!this.el) return;
    this.slides = this.el.querySelectorAll('.slide');
    this.dotsContainer = this.el.querySelector('.slider-dots');
    this.prevBtn = this.el.querySelector('.slider-prev');
    this.nextBtn = this.el.querySelector('.slider-next');
    this.index = 0;
    this.interval = options.interval || parseInt(this.el.dataset.interval) || 5000;
    this.autoplay = options.autoplay ?? (this.el.dataset.autoplay === 'true');
    this.timer = null;
    this._renderDots();
    this._bind();
    if(this.autoplay) this.startAutoPlay();
  }
  _renderDots(){
    if(!this.dotsContainer) return;
    this.dotsContainer.innerHTML = '';
    this.slides.forEach((_,i)=>{
      const btn = document.createElement('button');
      btn.addEventListener('click', ()=>this.goTo(i));
      if(i===0) btn.classList.add('active');
      this.dotsContainer.appendChild(btn);
    })
  }
  _update(){
    const offset = -this.index * 100;
    const slidesEl = this.el.querySelector('.slides');
    slidesEl.style.transform = `translateX(${offset}%)`;
    const dots = this.dotsContainer?.children;
    if(dots){Array.from(dots).forEach((d,i)=>d.classList.toggle('active', i===this.index))}
  }
  next(){this.index = (this.index+1)%this.slides.length;this._update();}
  prev(){this.index = (this.index-1+this.slides.length)%this.slides.length;this._update();}
  goTo(i){this.index = i%this.slides.length;this._update();}
  startAutoPlay(){if(this.timer) return;this.timer = setInterval(()=>this.next(), this.interval)}
  stopAutoPlay(){if(!this.timer) return;clearInterval(this.timer);this.timer=null}
  _bind(){
    this.nextBtn?.addEventListener('click', ()=>this.next());
    this.prevBtn?.addEventListener('click', ()=>this.prev());
    this.el.addEventListener('mouseenter', ()=>this.stopAutoPlay());
    this.el.addEventListener('mouseleave', ()=>{ if(this.autoplay) this.startAutoPlay() });
  }
}

document.addEventListener('DOMContentLoaded', ()=>{
  new Slider('.slider');
});

