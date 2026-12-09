// node tools/test-task.mjs — 툴바 "할 일"(☑) 명령과 Enter 이어 쓰기를 확인한다. 실패하면 종료 코드 1
import assert from "node:assert/strict";
import { EditorSelection, EditorState } from "@codemirror/state";
import { ensureSyntaxTree } from "@codemirror/language";
import { markdown, markdownLanguage, insertNewlineContinueMarkup } from "@codemirror/lang-markdown";
import { COMMANDS, commandSpec } from "./format.js";

const make = (doc, from = 0, to = from) => {
  const st = EditorState.create({ doc, selection: EditorSelection.range(from, to), extensions: [markdown({ base: markdownLanguage })] });
  ensureSyntaxTree(st, doc.length, 1000);
  return st;
};
const task = (doc, from, to) => {
  const st = make(doc, from, to), r = commandSpec(st, "task");
  return r ? st.update({ changes: r.changes }).state.doc.toString() : null;
};

assert.ok(COMMANDS.some((c) => c.name === "task" && c.label === "할 일"), "툴바 명령 목록에 할 일이 있다");
assert.equal(task("할 일", 0), "- [ ] 할 일", "일반 줄 -> 할 일");
assert.equal(task("- a", 3), "- [ ] a", "글머리 목록 -> 할 일(표시를 바꾼다)");
assert.equal(task("- [ ] a", 7), "a", "할 일을 한 번 더 누르면 걷힌다");
assert.equal(task("- [x] a", 7), "a", "체크된 할 일도 걷힌다");
assert.equal(task("a\n- b\n- [ ] c", 0, 13), "- [ ] a\n- [ ] b\n- [ ] c", "여러 줄: 섞여 있으면 모두 할 일로");
assert.equal(task("- [ ] a\n- [x] b", 0, 15), "a\nb", "여러 줄이 모두 할 일이면 모두 걷는다");
assert.equal(task("```\n코드\n```", 5), null, "코드 블록 안은 건드리지 않는다");
assert.equal(task("  들여쓴 글", 4), "- [ ]   들여쓴 글", "들여쓴 줄은 줄 맨 앞에 붙는다(다른 서식 버튼과 같다)");

// Enter: 할 일 줄에서 이어 쓰면 새 할 일이 생긴다(체크는 빈 칸으로)
{
  for (const [doc, want] of [["- [ ] a", "- [ ] a\n- [ ] "], ["- [x] a", "- [x] a\n- [ ] "]]) {
    const st = make(doc, doc.length);
    let out = st;
    assert.ok(insertNewlineContinueMarkup({ state: st, dispatch: (tr) => { out = tr.state; } }));
    assert.equal(out.doc.toString(), want, doc);
  }
}
console.log("task: ok");
