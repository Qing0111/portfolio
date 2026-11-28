// 純邏輯函式：網頁用 <script src="js/logic.js"></script> 載入，Node 測試用 require 載入

// 作品篩選：category 為 "all" 回傳全部，否則只回傳該類；一律回傳新陣列，不改原陣列
function filter_works(works, category) {
  if (category === "all") return works.slice();
  return works.filter(function (w) { return w.category === category; });
}

// 聯絡表單檢查：回傳 [{field, message}]，全部正確時回傳 []
function validate_contact(data) {
  var name = String((data && data.name) || "").trim();
  var email = String((data && data.email) || "").trim();
  var message = String((data && data.message) || "").trim();
  var errors = [];

  if (!name) errors.push({ field: "name", message: "請填寫名字。" });

  if (!email) {
    errors.push({ field: "email", message: "請填寫 Email。" });
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ field: "email", message: "Email 格式好像不太對。" });
  }

  if (!message) errors.push({ field: "message", message: "請寫下想說的話。" });

  return errors;
}

if (typeof module !== "undefined") module.exports = { filter_works, validate_contact };
