// 作品篩選與聯絡表單檢查（純邏輯，不碰 DOM）
// 網頁用 <script src="js/logic.js"></script> 載入；Node 測試用 require 載入。

// 依分類篩選作品。category 為 "all" 時回傳全部。
// 一律回傳新陣列，不會改到原本的 works。
function filter_works(works, category) {
  if (category === "all") return works.slice();
  return works.filter((work) => work.category === category);
}

// 檢查聯絡表單，回傳錯誤陣列 [{ field, message }]；全部正確時回傳 []。
function validate_contact({ name, email, message } = {}) {
  const clean = (value) => (typeof value === "string" ? value.trim() : "");
  const errors = [];

  if (!clean(name)) {
    errors.push({ field: "name", message: "請填寫名字。" });
  }

  const email_value = clean(email);
  if (!email_value) {
    errors.push({ field: "email", message: "請填寫 Email。" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email_value)) {
    errors.push({ field: "email", message: "Email 格式好像不太對，再檢查一下。" });
  }

  if (!clean(message)) {
    errors.push({ field: "message", message: "請填寫想說的話。" });
  }

  return errors;
}

if (typeof module !== "undefined") module.exports = { filter_works, validate_contact };
