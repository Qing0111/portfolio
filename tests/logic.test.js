// 執行：node --test tests/
// 測試 js/logic.js 的 filter_works 與 validate_contact（僅用 Node 內建模組）
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

const { filter_works, validate_contact } = require(path.join(__dirname, "..", "js", "logic.js"));

// 網頁上現有的 6 件作品（index.html 的 .card，順序相同）
function make_works() {
  return [
    { title: "森林野餐｜繪本插畫", category: "illust" },
    { title: "巷口麵包店｜品牌網站", category: "web" },
    { title: "葉日茶室｜品牌識別", category: "brand" },
    { title: "屋頂上的貓｜月曆插畫", category: "illust" },
    { title: "夏日音樂祭｜活動頁", category: "web" },
    { title: "慢慢烘豆｜包裝設計", category: "brand" },
  ];
}

const VALID = { name: "王小明", email: "ming@example.com", message: "想詢問插畫合作" };

// 取出錯誤陣列裡的 field，方便比對「只有某欄錯」
function fields_of(errors) {
  return errors.map((e) => e.field);
}

describe("filter_works", () => {
  test('"all" 回傳全部 6 件', () => {
    const works = make_works();
    const result = filter_works(works, "all");
    assert.equal(result.length, 6);
    assert.deepEqual(result, make_works());
  });

  test('"brand" 只剩 2 件品牌作品', () => {
    const result = filter_works(make_works(), "brand");
    assert.equal(result.length, 2);
    assert.ok(result.every((w) => w.category === "brand"));
    assert.deepEqual(
      result.map((w) => w.title),
      ["葉日茶室｜品牌識別", "慢慢烘豆｜包裝設計"]
    );
  });

  test('"illust" 與 "web" 各 2 件', () => {
    assert.equal(filter_works(make_works(), "illust").length, 2);
    assert.equal(filter_works(make_works(), "web").length, 2);
  });

  test("沒有作品的分類回傳空陣列", () => {
    assert.deepEqual(filter_works(make_works(), "photo"), []);
  });

  test("不會改到原本的陣列", () => {
    const works = make_works();
    const snapshot = make_works();
    filter_works(works, "brand");
    filter_works(works, "all");
    assert.deepEqual(works, snapshot);
  });

  test('"all" 回傳的是新陣列，不是原陣列本身', () => {
    const works = make_works();
    const result = filter_works(works, "all");
    assert.notEqual(result, works);
    result.pop();
    assert.equal(works.length, 6);
  });
});

describe("validate_contact", () => {
  test("全部正確 → []", () => {
    assert.deepEqual(validate_contact(VALID), []);
  });

  test("名字空白 → 只有 name 錯", () => {
    const errors = validate_contact({ ...VALID, name: "" });
    assert.deepEqual(fields_of(errors), ["name"]);
  });

  test("名字只有空白字元 → 只有 name 錯", () => {
    const errors = validate_contact({ ...VALID, name: "   " });
    assert.deepEqual(fields_of(errors), ["name"]);
  });

  test('Email 寫 "abc" → 只有 email 錯', () => {
    const errors = validate_contact({ ...VALID, email: "abc" });
    assert.deepEqual(fields_of(errors), ["email"]);
  });

  test("Email 空白 → 只有 email 錯", () => {
    const errors = validate_contact({ ...VALID, email: "" });
    assert.deepEqual(fields_of(errors), ["email"]);
  });

  test("內容只有空白 → 只有 message 錯", () => {
    const errors = validate_contact({ ...VALID, message: "   \n\t " });
    assert.deepEqual(fields_of(errors), ["message"]);
  });

  test("三欄都錯 → 三筆錯誤", () => {
    const errors = validate_contact({ name: " ", email: "abc", message: "" });
    assert.deepEqual(fields_of(errors).sort(), ["email", "message", "name"]);
  });

  test("每筆錯誤都有 field 與非空的 message 字串", () => {
    const errors = validate_contact({ name: "", email: "abc", message: "" });
    for (const e of errors) {
      assert.equal(typeof e.field, "string");
      assert.equal(typeof e.message, "string");
      assert.ok(e.message.trim().length > 0);
    }
  });
});
