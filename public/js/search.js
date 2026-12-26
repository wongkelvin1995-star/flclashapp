/* 站内搜索：读取 /search-index.json 后在浏览器本地匹配，不向任何服务器发送查询词。 */
(function () {
  var form = document.querySelector('[data-search-form]');
  var input = document.getElementById('search-q');
  var status = document.querySelector('[data-search-status]');
  var list = document.querySelector('[data-search-results]');
  if (!form || !input || !status || !list) return;

  var indexPromise = null;
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch('/search-index.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }
    return indexPromise;
  }

  function terms(q) {
    return q
      .toLowerCase()
      .split(/[\s,，。、;；]+/)
      .filter(function (t) {
        return t.length > 0;
      })
      .slice(0, 8);
  }

  function score(item, ts) {
    var title = item.t.toLowerCase();
    var desc = (item.d + ' ' + item.k).toLowerCase();
    var body = item.c.toLowerCase();
    var total = 0;
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      var s = 0;
      if (title.indexOf(t) !== -1) s += 10;
      if (desc.indexOf(t) !== -1) s += 4;
      if (body.indexOf(t) !== -1) s += 1;
      if (s === 0) return 0; // 所有词都必须命中
      total += s;
    }
    return total;
  }

  function snippet(item, ts) {
    var body = item.c;
    var lower = body.toLowerCase();
    var pos = -1;
    for (var i = 0; i < ts.length && pos === -1; i++) pos = lower.indexOf(ts[i]);
    if (pos === -1) return item.d;
    var start = Math.max(0, pos - 30);
    return (start > 0 ? '…' : '') + body.slice(start, start + 110) + '…';
  }

  function appendHighlighted(el, text, ts) {
    var lower = text.toLowerCase();
    var i = 0;
    while (i < text.length) {
      var best = -1;
      var bestLen = 0;
      for (var k = 0; k < ts.length; k++) {
        var p = lower.indexOf(ts[k], i);
        if (p !== -1 && (best === -1 || p < best)) {
          best = p;
          bestLen = ts[k].length;
        }
      }
      if (best === -1) {
        el.appendChild(document.createTextNode(text.slice(i)));
        break;
      }
      if (best > i) el.appendChild(document.createTextNode(text.slice(i, best)));
      var m = document.createElement('mark');
      m.textContent = text.slice(best, best + bestLen);
      el.appendChild(m);
      i = best + bestLen;
    }
  }

  function render(q) {
    var ts = terms(q);
    list.textContent = '';
    if (ts.length === 0) {
      status.textContent = '';
      return;
    }
    status.textContent = '正在搜索…';
    loadIndex()
      .then(function (index) {
        var hits = [];
        for (var i = 0; i < index.length; i++) {
          var s = score(index[i], ts);
          if (s > 0) hits.push({ item: index[i], s: s });
        }
        hits.sort(function (a, b) {
          return b.s - a.s;
        });
        status.textContent = hits.length ? '找到 ' + hits.length + ' 个相关页面：' : '没有找到相关页面，可以换个关键词，或浏览下方的全部页面。';
        hits.slice(0, 20).forEach(function (h) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.className = 'card-link';
          a.href = h.item.u;
          var title = document.createElement('span');
          title.className = 'card-title';
          appendHighlighted(title, h.item.t, ts);
          var desc = document.createElement('span');
          desc.className = 'card-desc';
          appendHighlighted(desc, snippet(h.item, ts), ts);
          a.appendChild(title);
          a.appendChild(desc);
          li.appendChild(a);
          list.appendChild(li);
        });
      })
      .catch(function () {
        status.textContent = '搜索索引加载失败，请刷新重试，或浏览下方的全部页面。';
      });
  }

  var params = new URLSearchParams(window.location.search);
  var initial = (params.get('q') || '').slice(0, 80);
  if (initial) {
    input.value = initial;
    render(initial);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = input.value.trim().slice(0, 80);
    var url = q ? '/search/?q=' + encodeURIComponent(q) : '/search/';
    window.history.replaceState(null, '', url);
    render(q);
  });
})();
