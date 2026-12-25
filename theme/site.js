(function () {
  'use strict';

  /* 年份与年龄：按访问时间实时计算，不再手工维护 */
  function updateDates() {
    var now = new Date();
    var age = now.getFullYear() - 1994;
    var beforeBirthday =
      now.getMonth() < 2 || (now.getMonth() === 2 && now.getDate() < 19);
    if (beforeBirthday) age -= 1;

    var yearEl = document.getElementById('current-year');
    var ageEl = document.getElementById('age');
    var futureEl = document.getElementById('future-age');

    if (yearEl) yearEl.textContent = String(now.getFullYear());
    if (ageEl) ageEl.textContent = String(age);
    if (futureEl) futureEl.textContent = String(age + 100);
  }

  /* 红包二维码：点击名字展开 / 收起 */
  function initSponsor() {
    var trigger = document.getElementById('sponsor-trigger');
    var panel = document.getElementById('sponsor');
    if (!trigger || !panel) return;

    trigger.addEventListener('click', function () {
      var expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      panel.hidden = expanded;
    });
  }

  /* 留言：首次点击时才加载 Twikoo，并给出加载 / 失败提示 */
  function initComments() {
    var trigger = document.getElementById('comment-trigger');
    var heading = document.getElementById('comments-title');
    var status = document.getElementById('comment-status');
    if (!trigger) return;

    var triggerLabel = trigger.innerHTML;
    var twikooLoaded = false;
    var loading = false;
    var scriptPromise = null;

    function setStatus(text) {
      if (status) status.textContent = text;
    }

    function loadScript() {
      if (scriptPromise) return scriptPromise;
      scriptPromise = new Promise(function (resolve, reject) {
        var script = document.createElement('script');
        script.src = 'theme/vendor/twikoo.all.min.js?v=2.0.17';
        script.async = true;
        script.onload = resolve;
        script.onerror = function () {
          scriptPromise = null;
          reject(new Error('twikoo script failed to load'));
        };
        document.head.appendChild(script);
      });
      return scriptPromise;
    }

    function loadComments() {
      if (twikooLoaded || loading) return;
      loading = true;
      trigger.disabled = true;
      trigger.textContent = '加载中…';
      trigger.setAttribute('aria-expanded', 'true');
      setStatus('留言加载中…');

      loadScript()
        .then(function () {
          if (!window.twikoo || typeof window.twikoo.init !== 'function') {
            throw new Error('twikoo is not available');
          }
          return window.twikoo.init({
            envId: 'https://twikoo.joker.cc/',
            el: '#tcomment',
          });
        })
        .then(function () {
          twikooLoaded = true;
          setStatus('');
          if (heading) heading.innerHTML = triggerLabel;
        })
        .catch(function () {
          loading = false;
          trigger.disabled = false;
          trigger.innerHTML = triggerLabel;
          trigger.setAttribute('aria-expanded', 'false');
          setStatus('留言加载失败，请稍后再试。');
        });
    }

    trigger.addEventListener('click', loadComments);
    Array.prototype.forEach.call(
      document.querySelectorAll('.comment-link'),
      function (link) {
        link.addEventListener('click', loadComments);
      }
    );

    if (window.location.hash === '#comments') loadComments();
  }

  /* 51.la 统计：等页面加载完成后再请求，避免阻塞首屏 */
  function initAnalytics() {
    var script = document.createElement('script');
    script.src = 'https://sdk.51.la/js-sdk-pro.min.js';
    script.charset = 'UTF-8';
    script.id = 'LA_COLLECT';
    script.onload = function () {
      if (window.LA && typeof window.LA.init === 'function') {
        window.LA.init({ id: 'K1YCAsJNQWDsv3Ko', ck: 'K1YCAsJNQWDsv3Ko' });
      }
    };
    document.head.appendChild(script);
  }

  function init() {
    updateDates();
    initSponsor();
    initComments();
    if (document.readyState === 'complete') {
      initAnalytics();
    } else {
      window.addEventListener('load', initAnalytics, { once: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
