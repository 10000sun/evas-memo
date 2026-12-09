// static/tasks.js 단위 테스트: node --test tests/tasks.test.js (pytest의 test_tasks_js.py가 같이 돌린다)
const test = require("node:test");
const assert = require("node:assert");
const path = require("node:path");
const T = require(path.join(__dirname, "..", "static", "tasks.js"));

const apply = (text, c) => (c ? text.slice(0, c.from) + c.insert + text.slice(c.to) : text);

test("할 일 항목을 본문 순서대로 찾고 체크 상태를 읽는다", () => {
  const text = "- [ ] 가\n- [x] 나\n* [X] 다\n1. [ ] 라\n  - [ ] 마(하위)\n일반 글 [ ] 아님\n- 그냥 목록";
  assert.deepEqual(T.find(text).map((t) => t.checked), [false, true, true, false, false]);
});

test("코드 블록 안의 - [ ] 는 할 일이 아니다(펜스 ``` 와 ~~~ 모두)", () => {
  const text = "- [ ] 앞\n```\n- [ ] 코드\n```\n- [x] 뒤\n~~~js\n- [ ] 또 코드\n~~~\n- [ ] 끝";
  assert.deepEqual(T.find(text).map((t) => t.checked), [false, true, false]);
});

test("다른 종류의 펜스를 만나도 코드 블록이 안 끝난다", () => {
  assert.equal(T.find("```\n~~~\n- [ ] 코드\n```\n- [ ] 밖").length, 1);
});

test("체크를 켜고 끈다: 해당 글자 한 개만 바뀌고 다른 줄은 그대로", () => {
  const text = "- [ ] 가\n- [x] 나\n- [ ] 다";
  assert.equal(apply(text, T.set(text, 0, true)), "- [x] 가\n- [x] 나\n- [ ] 다");
  assert.equal(apply(text, T.set(text, 1, false)), "- [ ] 가\n- [ ] 나\n- [ ] 다");
  assert.equal(apply(text, T.set(text, 2, true)), "- [ ] 가\n- [x] 나\n- [x] 다");
});

test("이미 그 상태거나 없는 번호면 null(다른 사람이 먼저 바꿔도 뒤집히지 않는다)", () => {
  const text = "- [ ] 가\n- [x] 나";
  assert.equal(T.set(text, 0, false), null);
  assert.equal(T.set(text, 1, true), null);
  assert.equal(T.set(text, 5, true), null);
});

test("한글·이모지가 앞에 있어도 위치가 맞는다", () => {
  const text = "가나다 😀\n- [ ] 할 일 😀\n- [ ] 둘";
  assert.equal(apply(text, T.set(text, 1, true)), "가나다 😀\n- [ ] 할 일 😀\n- [x] 둘");
});

test("[X] 대문자와 번호 목록의 할 일도 다룬다", () => {
  const text = "1. [X] 가\n2) [ ] 나";
  assert.deepEqual(T.find(text).map((t) => t.checked), [true, false]);
  assert.equal(apply(text, T.set(text, 0, false)), "1. [ ] 가\n2) [ ] 나");
});

test("[ ] 뒤에 글자가 바로 붙으면 할 일이 아니다", () => {
  assert.equal(T.find("- [ ]가\n- [ ]").length, 1); // 뒤에 아무것도 없는 줄은 빈 할 일
});
