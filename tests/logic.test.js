// 執行方式：node --test tests/
// 只用 Node 內建的 node:test 與 node:assert，不需安裝任何套件。
const test = require("node:test");
const assert = require("node:assert/strict");
const { filter_works, validate_contact } = require("../js/logic.js");

// 網頁上現有的 6 件作品（index.html #works）
function make_works() {
  return [
    { title: "森林裡的午後", category: "illustration" },
    { title: "麥田烘焙坊", category: "brand" },
    { title: "小島書店官網", category: "web" },
    { title: "窗邊的貓", category: "illustration" },
    { title: "山嵐茶飲", category: "brand" },
    { title: "晨光瑜珈預約頁", category: "web" },
  ];
}

const valid_contact = {
  name: "王小明",
  email: "ming@example.com",
  message: "想請你幫忙設計店裡的 Logo。",
};

// 只取出錯誤的欄位名稱，方便比對
function fields_of(errors) {
  return errors.map((e) => e.field);
}

// ---------- filter_works ----------

test("filter_works：all 回傳全部 6 件", () => {
  const works = make_works();
  const result = filter_works(works, "all");
  assert.equal(result.length, 6);
  assert.deepEqual(result, make_works());
});

test("filter_works：brand 只剩 2 件品牌", () => {
  const result = filter_works(make_works(), "brand");
  assert.equal(result.length, 2);
  assert.ok(result.every((w) => w.category === "brand"));
  assert.deepEqual(
    result.map((w) => w.title),
    ["麥田烘焙坊", "山嵐茶飲"]
  );
});

test("filter_works：illustration、web 各 2 件", () => {
  const works = make_works();
  assert.deepEqual(
    filter_works(works, "illustration").map((w) => w.title),
    ["森林裡的午後", "窗邊的貓"]
  );
  assert.deepEqual(
    filter_works(works, "web").map((w) => w.title),
    ["小島書店官網", "晨光瑜珈預約頁"]
  );
});

test("filter_works：不會改到原本的陣列", () => {
  const works = make_works();
  filter_works(works, "brand");
  filter_works(works, "all");
  assert.deepEqual(works, make_works());
});

test("filter_works：回傳新陣列，改結果不影響原陣列（含 all）", () => {
  const works = make_works();
  for (const category of ["all", "brand"]) {
    const result = filter_works(works, category);
    assert.notEqual(result, works);
    result.push({ title: "新作品", category });
    result.length = 0;
  }
  assert.deepEqual(works, make_works());
});

// ---------- validate_contact ----------

test("validate_contact：全部正確回傳 []", () => {
  assert.deepEqual(validate_contact({ ...valid_contact }), []);
});

test("validate_contact：名字空白 → 只有 name 錯", () => {
  const errors = validate_contact({ ...valid_contact, name: "" });
  assert.deepEqual(fields_of(errors), ["name"]);
});

test("validate_contact：名字只有空白字元 → 只有 name 錯", () => {
  const errors = validate_contact({ ...valid_contact, name: "   " });
  assert.deepEqual(fields_of(errors), ["name"]);
});

test('validate_contact：Email 寫 "abc" → 只有 email 錯', () => {
  const errors = validate_contact({ ...valid_contact, email: "abc" });
  assert.deepEqual(fields_of(errors), ["email"]);
});

test("validate_contact：內容只有空白 → 只有 message 錯", () => {
  const errors = validate_contact({ ...valid_contact, message: "  \n\t " });
  assert.deepEqual(fields_of(errors), ["message"]);
});

test("validate_contact：每筆錯誤都是 {field, message}，message 為非空字串", () => {
  const errors = validate_contact({ name: "", email: "abc", message: " " });
  assert.deepEqual(fields_of(errors).sort(), ["email", "message", "name"]);
  for (const e of errors) {
    assert.deepEqual(Object.keys(e).sort(), ["field", "message"]);
    assert.equal(typeof e.message, "string");
    assert.ok(e.message.trim().length > 0);
  }
});
