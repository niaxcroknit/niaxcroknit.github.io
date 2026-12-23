/* 글 안의 뜨개 계산기. 입력값은 어디에도 저장하거나 보내지 않아요. */
(function () {
  'use strict';
  function r1(n) { return Math.round(n * 10) / 10; }
  // total을 count개로 나눠요. [큰 간격, 횟수, 작은 간격, 횟수]
  function split(total, count) {
    var base = Math.floor(total / count), rem = total % count;
    return [base + 1, rem, base, count - rem];
  }
  function whole() {
    for (var i = 0; i < arguments.length; i++) if (!Number.isInteger(arguments[i]) || arguments[i] < 1) return false;
    return true;
  }
  function join(s, fn) {
    var out = [];
    if (s[1]) out.push(fn(s[0]) + ' × ' + s[1] + '번');
    if (s[3]) out.push(fn(s[2]) + ' × ' + s[3] + '번');
    return out.join(', ');
  }
  var calcs = {
    gauge: function (v) {
      var w = +v.w, p = +v.p, m = +v.m;
      if (!(w > 0 && p > 0 && m > 0)) return '0보다 큰 숫자를 넣어 주세요.';
      return '도안에서 완성 치수가 ' + r1(w * m / p) + 'cm에 가장 가까운 사이즈를 뜨세요. ' +
        '도안의 ' + r1(w) + 'cm 사이즈를 그대로 뜨면 약 ' + r1(w * p / m) + 'cm가 돼요.';
    },
    width: function (v) {
      var n = +v.n, w = +v.w, t = +v.t;
      if (!(whole(n) && w > 0 && t > 0)) return '0보다 큰 숫자를 넣어 주세요. 코수는 정수예요.';
      var need = Math.round(n / w * t), d = need - n;
      return '실제 게이지는 10cm에 약 ' + r1(n / w * 10) + '코예요. ' + r1(t) + 'cm를 뜨려면 약 ' + need + '코가 필요해요' +
        (d ? ' (지금보다 ' + Math.abs(d) + '코 ' + (d > 0 ? '많게' : '적게') + ').' : '. 지금 코수가 맞아요.');
    },
    yarn: function (v) {
      var om = +v.om, ob = +v.ob, nm = +v.nm, mg = +v.mg;
      if (!(om > 0 && ob > 0 && nm > 0 && mg >= 0)) return '0보다 큰 숫자를 넣어 주세요.';
      var t = om * ob, up = function (x) { return Math.ceil(x - 1e-9); };
      return '총 ' + r1(t) + 'm가 필요해서 최소 ' + up(t / nm) + '볼, 여유 ' + r1(mg) + '%를 더하면 ' +
        up(t * (1 + mg / 100) / nm) + '볼이에요.';
    },
    even: function (v) {
      var n = +v.n, k = +v.k;
      if (!whole(n, k)) return '1 이상의 정수를 넣어 주세요.';
      if (v.t === 'dec') {
        if (k * 2 > n) return '한 단에서는 지금 코수의 절반까지만 줄일 수 있어요.';
        return join(split(n, k), function (g) {
          return g > 2 ? (g - 2) + '코 뜨고 2코 모아뜨기' : '2코 모아뜨기';
        }) + '. 줄인 뒤 ' + (n - k) + '코예요.';
      }
      if (k > n) return '늘릴 코수가 지금 코수보다 많아요. 여러 단에 나눠 늘려 주세요.';
      return join(split(n, k), function (g) { return g + '코 뜨고 1코 늘림'; }) + '. 늘린 뒤 ' + (n + k) + '코예요.';
    },
    sleeve: function (v) {
      var a = +v.a, b = +v.b, r = +v.r;
      if (!whole(a, b, r)) return '1 이상의 정수를 넣어 주세요.';
      if (a <= b) return '시작 코수가 끝 코수보다 커야 해요.';
      if ((a - b) % 2) return '한 번에 2코씩 줄이므로, 두 코수의 차이가 짝수여야 해요.';
      var c = (a - b) / 2, flat = v.m === 'flat', unit = flat ? 2 : 1, u = Math.floor(r / unit);
      if (u < c) return '단수가 부족해요. 최소 ' + c * unit + '단이 필요해요.';
      var s = split(u, c); s[0] *= unit; s[2] *= unit;
      return '모두 ' + c + '번 줄여요: ' + join(s, function (g) { return g + '단마다'; }) + '.' +
        (r % unit ? ' 남는 1단은 줄임 없이 떠요.' : '');
    }
  };
  if (typeof module !== 'undefined') { module.exports = calcs; return; }
  document.querySelectorAll('[data-calc]').forEach(function (box) {
    var fn = calcs[box.dataset.calc], out = box.querySelector('.out');
    function run() {
      var v = {};
      box.querySelectorAll('[name]').forEach(function (e) { v[e.name] = e.value; });
      out.textContent = fn(v);
    }
    box.addEventListener('input', run); run();
  });
})();
