'use strict';

// 每个时段依次为星期（0 表示周日）和本地开课时间。页面与试听卡共用此配置。
const courses = [
  {
    name: '幼儿启蒙班', age: '4–6 岁', image: 'kids', length: 45,
    description: '用小游戏带孩子认识左右、练习平衡。听到口令后站稳、握拳，试着完成第一次前踢。',
    focus: ['趣味体能', '基础礼仪', '身体协调'],
    slots: [[3, '17:00'], [6, '09:30'], [0, '10:30']]
  },
  {
    name: '少儿进阶班', age: '7–12 岁', image: 'junior', length: 60,
    description: '从站姿和步法开始，练习前踢、横踢与基础品势。通过脚靶练习，学会控制距离和力度。',
    focus: ['基础腿法', '脚靶练习', '入门品势'],
    slots: [[2, '18:30'], [4, '18:30'], [6, '14:00']]
  },
  {
    name: '青少年提高班', age: '13–16 岁', image: 'teen', length: 60,
    description: '跟着教练拆解组合腿法与品势，从单个动作过渡到连贯练习。初学者可从基础动作开始。',
    focus: ['组合腿法', '品势训练', '攻防步法'],
    slots: [[3, '19:00'], [5, '19:00'], [0, '15:30']]
  }
];

const $ = selector => document.querySelector(selector);
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
const weekdays = '日一二三四五六';
const panel = $('#panel');
const body = $('#panel-body');
const film = $('#film');
const video = $('#film video');
const preview = $('#preview');
// 预览只播放一次。节省流量或减少动态效果时只展示封面。
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  preview.muted = true;
  preview.src = './assets/preview.mp4';
  preview.play().catch(() => { /* 低电量模式允许保留静态封面 */ });
}
const menu = $('#menu');
const nav = $('#navigation');

function setNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setNav(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setNav(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setNav(false);
    menu.focus();
  }
});
matchMedia('(max-width:900px)').addEventListener('change', () => setNav(false));

const anchors = [...nav.querySelectorAll('a')];
function highlightSection() {
  const threshold = $('header').offsetHeight + 90;
  const reachedBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
  let active = anchors[0];
  for (const link of anchors) {
    if ($(link.hash).getBoundingClientRect().top <= threshold || reachedBottom) active = link;
  }
  for (const link of anchors) {
    if (active === link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', highlightSection, {passive:true});
window.addEventListener('resize', highlightSection);
window.addEventListener('load', highlightSection);

for (const dialog of [panel, film]) {
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
}
document.querySelectorAll('[data-watch]').forEach(button => {
  button.onclick = () => {
    film.showModal();
    preview.pause();
    video.play().catch(() => {
      // 受到浏览器的自动播放策略限制时，保留原生播放控件。
      if (video.error) $('.film-error').hidden = false;
    });
  };
});
video.addEventListener('error', () => { $('.film-error').hidden = false; });
film.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});

$('#courses').innerHTML = courses.map((course,i) => `
  <button class="course" data-course="${i}" aria-label="${course.age}，${course.name}，查看详情">
    <img width="1200" height="800" src="./assets/${course.image}.webp" alt="" loading="lazy">
    <span><span class="age">${course.age}</span><strong>${course.name}</strong></span>
    <span class="round"><svg><use href="#diagonal"/></svg></span>
  </button>`).join('');

// 弹窗会反复打开，及时解除组件在 document 和 window 上的监听。
function releaseClassPicker() {
  $('#class-select')?.tomselect?.destroy();
}
panel.addEventListener('close', () => {
  if (!panel.open) releaseClassPicker();
});

function renderPanel(title, html) {
  releaseClassPicker();
  $('#panel-title').textContent = title;
  body.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $('#panel-title').focus({preventScroll:true});
}

function showCourse(i) {
  const course = courses[i];
  renderPanel(course.name, `
    <img class="detail-photo" src="./assets/${course.image}.webp" alt="">
    <p class="meta">${course.age}　/　每节 ${course.length} 分钟</p>
    <p class="description">${course.description}</p>
    <ul class="focus-list">${course.focus.map(skill => `<li>${skill}</li>`).join('')}</ul>
    <button class="button full" id="choose">预约免费体验${arrow}</button>`);
  $('#choose').onclick = () => showTrial(i);
}

function showSchedule() {
  renderPanel('每周课表', `
    <p class="notice">以下为常规上课时间，可选择班级查看近期体验时段。</p>
    ${courses.map((course,i) => `
      <button class="schedule-row" data-book="${i}">
        <span><b>${course.name}</b>　${course.age}
          <small>${course.slots.map(([day,time]) => `周${weekdays[day]} ${time}`).join('　')}</small>
        </span>${arrow}
      </button>`).join('')}
    <p class="demo">作品演示 · 课表为示例数据</p>`);
  body.querySelectorAll('[data-book]').forEach(button => {
    button.onclick = () => showTrial(Number(button.dataset.book));
  });
}

// 从明天起取接下来七天，避免出现已结束或来不及赶到的体验场次。
function upcoming(course, now = new Date()) {
  const slots = [];
  for (let offset = 1; offset <= 7; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    for (const [day, time] of course.slots) {
      if (day !== date.getDay()) continue;
      slots.push({date:`${date.getMonth()+1}月${date.getDate()}日`, week:'周' + weekdays[day], time});
    }
  }
  return slots;
}

function setupClassPicker(select) {
  // 脚本加载失败时保留原生单选和原有的 change 事件。
  if (!window.TomSelect) return;

  function courseLabel(data, escape, withPhoto = false) {
    const course = courses[Number(data.value)];
    const photo = withPhoto ? `<img src="./assets/${escape(course.image)}.webp" alt="">` : '';
    return `<div>${photo}<b>${escape(course.name)}</b><span>${escape(course.age)}</span></div>`;
  }

  const picker = new TomSelect(select, {
    controlInput: null,
    openOnFocus: false,
    closeAfterSelect: true,
    hideSelected: false,
    onDelete: () => false,
    render: { item: courseLabel, option: (data, escape) => courseLabel(data, escape, true) },
    onDropdownClose() {
      this.clearActiveOption();
    },
    onDropdownOpen(dropdown) {
      this.setActiveOption(this.getOption(this.getValue()));
      // 横屏时仅滚动弹窗，让列表完整显示。
      const overflow = dropdown.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom;
      if (overflow > 0) panel.scrollTop += overflow + 8;
    }
  });

  // 将展开动作与浏览器的异步聚焦分开，避免快速操作后列表自行重新打开。
  function toggle() {
    if (picker.isOpen) return picker.close();
    picker.refreshOptions(false);
    picker.open();
  }
  picker.control.addEventListener('click', event => {
    event.stopImmediatePropagation();
    toggle();
  }, true);

  picker.control.addEventListener('keydown', event => {
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
    } else if (event.key === ' ' || (!picker.isOpen && ['Enter', 'ArrowUp'].includes(event.key))) {
      event.preventDefault();
      if (picker.isOpen) picker.activeOption?.click();
      else toggle();
    } else {
      return;
    }
    event.stopImmediatePropagation();
  }, true);
}

function showTrial(selected = 0, slotIndex = 0) {
  renderPanel('预约免费体验', `
    <p class="notice">每位新学员可体验一次，选好时间即可生成试听卡。</p>
    <form id="trial-form">
      <label for="class-select">选择班级</label>
      <select id="class-select" name="course">${courses.map((course, i) =>
        `<option value="${i}" ${selected===i?'selected':''}>${course.name}　${course.age}</option>`).join('')}</select>
      <fieldset><legend>选择体验时间</legend><div id="slots"></div></fieldset>
      <p class="demo">作品演示 · 无需填写个人信息，不会实际占位</p>
      <button class="button full" type="submit">生成试听卡${arrow}</button>
    </form>`);
  const select = $('#class-select');
  let times;
  function refreshTimes(index) {
    const course = courses[Number(select.value)];
    times = upcoming(course);
    $('#slots').innerHTML = times.map((slot,i) => `
      <label><input type="radio" class="sr-only" name="slot" value="${i}" ${i===index?'checked':''} required>
      <span><b>${slot.date}</b>${slot.week}　${slot.time}<small>${course.length} 分钟</small></span></label>`).join('');
  }
  refreshTimes(slotIndex);
  select.onchange = () => refreshTimes(0);
  setupClassPicker(select);
  $('#trial-form').onsubmit = event => {
    event.preventDefault();
    const i = Number(select.value);
    const j = Number(new FormData(event.target).get('slot'));
    showTicket(i, j, times[j]);
  };
}

function showTicket(i, j, slot) {
  const course = courses[i];
  renderPanel('我的试听卡', `
    <div class="ticket">
      <strong>劲界跆拳道</strong><small>体验课 · 演示卡</small>
      <h3>${course.name}</h3>
      <p>${course.age}　/　${course.length} 分钟</p>
      <p class="ticket-date">${slot.date}　${slot.week}　${slot.time}</p>
    </div>
    <p class="description">提前 10 分钟到馆，穿宽松运动服，带上水杯和毛巾。</p>
    <p class="demo">此卡仅供演示，未向道馆提交预约。</p>
    <div class="ticket-actions"><button id="edit">修改选择</button><button class="button" data-close>完成</button></div>`);
  $('#edit').onclick = () => showTrial(i,j);
  body.querySelector('[data-close]').onclick = () => panel.close();
}

$('#schedule').onclick = showSchedule;
document.querySelectorAll('[data-trial]').forEach(button => { button.onclick = () => showTrial(); });
document.querySelectorAll('[data-course]').forEach(button => {
  button.onclick = () => showCourse(Number(button.dataset.course));
});
