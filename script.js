// ===== 取得畫面元素 =====

const calendar = document.querySelector(".calendar");
const calendarView = document.querySelector(".horizontal-box1");

const lastMonthButton = document.querySelector(".left-button");
const nextMonthButton = document.querySelector(".right-button");
const calendarCaption = document.querySelector(".calendar-caption");

const lastMonthLabel = document.querySelector("#last-month-label");
const nextMonthLabel = document.querySelector("#next-month-label");

// ===== 目前顯示的月份 =====

const today = new Date();

let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let selectedDate = null;

// ===== 讀取已儲存的紀錄 =====

const storageKey = "our-calendar-records";
let records = {};

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));

  if (saved && typeof saved === "object" && !Array.isArray(saved)) {
    records = saved;
  }
} catch (error) {
  console.error("無法讀取紀錄：", error);
}

// ===== 建立當日紀錄畫面 =====

const dayView = document.createElement("section");
dayView.className = "day-view";
dayView.hidden = true;

dayView.innerHTML = `
  <button type="button" class="back-button">← 返回月曆</button>

  <h2 class="day-title"></h2>

  <div class="day-records"></div>

  <h3>新增紀錄</h3>

  <form class="record-form">
    <label>
      標題
      <input
        name="title"
        type="text"
        maxlength="100"
        placeholder="例如：第一次一起看電影"
        required
      >
    </label>

    <label>
      詳細內容
      <textarea
        name="content"
        rows="6"
        placeholder="記下當天發生的事情……"
      ></textarea>
    </label>

    <button type="submit">儲存紀錄</button>
  </form>

  <p class="save-message" role="status"></p>
`;

calendarView.insertAdjacentElement("afterend", dayView);

const backButton = dayView.querySelector(".back-button");
const dayTitle = dayView.querySelector(".day-title");
const dayRecords = dayView.querySelector(".day-records");
const recordForm = dayView.querySelector(".record-form");
const saveMessage = dayView.querySelector(".save-message");

// ===== 日期與儲存工具 =====

// 使用本地日期，產生 YYYY-MM-DD
function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getRecords(dateKey) {
  return Array.isArray(records[dateKey]) ? records[dateKey] : [];
}

function saveRecords() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records));
    saveMessage.textContent = "";
    return true;
  } catch (error) {
    saveMessage.textContent = "儲存失敗，請檢查瀏覽器儲存權限或剩餘空間。";

    console.error(error);
    return false;
  }
}

// ===== 更新英文月份文字 =====

function updateMonthLabels() {
  const lastMonth = new Date(viewYear, viewMonth - 1, 1);
  const nextMonth = new Date(viewYear, viewMonth + 1, 1);

  lastMonthLabel.textContent = lastMonth.toLocaleString("en-US", {
    month: "long",
  });

  nextMonthLabel.textContent = nextMonth.toLocaleString("en-US", {
    month: "long",
  });

  lastMonthButton.setAttribute(
    "aria-label",
    `上一個月：${lastMonth.getFullYear()}年${lastMonth.getMonth() + 1}月`,
  );

  nextMonthButton.setAttribute(
    "aria-label",
    `下一個月：${nextMonth.getFullYear()}年${nextMonth.getMonth() + 1}月`,
  );
}

// ===== 產生月曆 =====

function renderCalendar() {
  updateMonthLabels();
  calendarCaption.textContent = new Date(viewYear, viewMonth, 1).toLocaleString(
    "en-US",
    {
      year: "numeric",
      month: "long",
    },
  );

  // 清除日期格，保留星期標題
  calendar.querySelectorAll(".calendar-day").forEach(function (cell) {
    cell.remove();
  });

  const firstDay = new Date(viewYear, viewMonth, 1);

  // 星期日為第一欄
  let offset = firstDay.getDay();

  // 本月有幾天
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  // 自動算出需要幾週，避免固定35格時漏掉月底
  const weeksNeeded = Math.ceil((offset + daysInMonth) / 7);
  if (weeksNeeded <= 5 && offset <= 2) {
    offset += 7;
  }

  const todayKey = getDateKey(new Date());

  for (let i = 0; i < 42; i++) {
    const date = new Date(viewYear, viewMonth, 1 - offset + i);
    const dateKey = getDateKey(date);

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "calendar-day";

    cell.setAttribute(
      "aria-label",
      `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日，查看紀錄`,
    );

    if (date.getMonth() !== viewMonth) {
      cell.classList.add("other-month");
    }

    if (dateKey === todayKey) {
      cell.classList.add("is-today");
    }

    // 日期數字
    const number = document.createElement("span");
    number.className = "day-number";
    number.textContent = date.getDate();

    cell.appendChild(number);

    // 月曆中的事項標題
    const eventList = document.createElement("span");
    eventList.className = "calendar-events";

    getRecords(dateKey).forEach(function (record) {
      const event = document.createElement("span");
      event.className = "calendar-event";
      event.textContent = record.title;
      event.title = record.title;

      eventList.appendChild(event);
    });

    cell.appendChild(eventList);

    cell.addEventListener("click", function () {
      openDay(dateKey);
    });

    calendar.appendChild(cell);
  }
}

// ===== 左右翻月 =====

function changeMonth(amount) {
  // 自動處理12月與1月之間的跨年
  const newMonth = new Date(viewYear, viewMonth + amount, 1);

  viewYear = newMonth.getFullYear();
  viewMonth = newMonth.getMonth();

  renderCalendar();
}

lastMonthButton.addEventListener("click", function () {
  changeMonth(-1);
});

nextMonthButton.addEventListener("click", function () {
  changeMonth(1);
});

// ===== 開啟當日畫面 =====

function openDay(dateKey) {
  selectedDate = dateKey;

  const [year, month, day] = dateKey.split("-").map(Number);
  dayTitle.textContent = `${year}年${month}月${day}日`;

  recordForm.reset();
  saveMessage.textContent = "";

  // sidebar、月曆和箭頭一起隱藏
  calendarView.hidden = true;
  dayView.hidden = false;

  renderDayRecords();
}

// ===== 顯示當日詳細紀錄 =====

function renderDayRecords() {
  dayRecords.replaceChildren();

  const list = getRecords(selectedDate);

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "這天還沒有紀錄，新增第一筆吧！";

    dayRecords.appendChild(empty);
    return;
  }

  list.forEach(function (record) {
    const article = document.createElement("article");
    article.className = "day-record";

    const title = document.createElement("h3");
    title.textContent = record.title;

    const content = document.createElement("p");
    content.className = "record-content";
    content.textContent = record.content;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "刪除";

    deleteButton.addEventListener("click", function () {
      if (!confirm("確定要刪除這筆紀錄嗎？")) {
        return;
      }

      const previousList = records[selectedDate];

      records[selectedDate] = getRecords(selectedDate).filter(function (item) {
        return item.id !== record.id;
      });

      if (saveRecords()) {
        renderDayRecords();
      } else {
        records[selectedDate] = previousList;
      }
    });

    article.append(title, content, deleteButton);
    dayRecords.appendChild(article);
  });
}

// ===== 新增紀錄 =====

recordForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const titleInput = recordForm.elements.namedItem("title");
  const contentInput = recordForm.elements.namedItem("content");

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title) {
    saveMessage.textContent = "請輸入標題。";
    return;
  }

  const previousList = records[selectedDate];

  const newRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: title,
    content: content,
  };

  records[selectedDate] = [...getRecords(selectedDate), newRecord];

  if (saveRecords()) {
    recordForm.reset();
    renderDayRecords();
    saveMessage.textContent = "已儲存！";
  } else {
    if (previousList === undefined) {
      delete records[selectedDate];
    } else {
      records[selectedDate] = previousList;
    }
  }
});

// ===== 返回月曆 =====

backButton.addEventListener("click", function () {
  dayView.hidden = true;
  calendarView.hidden = false;

  renderCalendar();
});

// ===== 第一次載入 =====

renderCalendar();
