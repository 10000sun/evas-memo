// 본문 속 할 일 체크박스("- [ ] 글" / "- [x] 글")를 찾고 체크를 바꾼다. 미리보기의 네모를 눌러 본문 글자를 고칠 때 쓴다.
// 브라우저(전역 Tasks)와 node 테스트(require) 겸용
(function (root) {
  const ITEM = /^[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+\[([ xX])\](?=[ \t]|$)/;
  const FENCE = /^ {0,3}(`{3,}|~{3,})/;

  // 코드 블록(펜스) 밖의 할 일 항목들: [{at: "[" 의 위치, checked}]. 본문 순서가 미리보기 체크박스의 순서다
  function find(text) {
    const out = [];
    let fence = null, pos = 0;
    for (const line of text.split("\n")) {
      const f = FENCE.exec(line);
      if (f) fence = !fence ? f[1][0] : f[1][0] === fence ? null : fence;
      else if (!fence) {
        const m = ITEM.exec(line);
        if (m) out.push({ at: pos + m[0].lastIndexOf("["), checked: m[1] !== " " });
      }
      pos += line.length + 1;
    }
    return out;
  }

  // k번째 할 일의 체크를 checked로 맞추는 변경 {from, to, insert}. 이미 그 상태거나 k번째가 없으면 null(여러 번 불러도 같은 결과)
  function set(text, k, checked) {
    const t = find(text)[k];
    return t && t.checked !== checked ? { from: t.at + 1, to: t.at + 2, insert: checked ? "x" : " " } : null;
  }

  const api = { find, set };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Tasks = api;
})(typeof self !== "undefined" ? self : this);
