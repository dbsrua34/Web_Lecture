let wageInput = document.querySelector('#wage');
let monthInput = document.querySelector('#monthInput');
let searchBtn = document.querySelector('#searchBtn');
let prevBtn = document.querySelector('#prevBtn');
let nextBtn = document.querySelector('#nextBtn');
let calTitle = document.querySelector('#calTitle');
let daysArea = document.querySelector('#daysArea');
let dayHourInputs = document.querySelectorAll('.day-hour');

let sumHoursText = document.querySelector('#sumHours');
let basePayText = document.querySelector('#basePay');
let holidayPayText = document.querySelector('#holidayPay');
let totalPayText = document.querySelector('#totalPay');

let today = new Date();
let currentDate = new Date(today.getFullYear(), today.getMonth(), 1);
let customDays = {};

function updateMonthField() {
    let year = currentDate.getFullYear();
    let month = String(currentDate.getMonth() + 1).padStart(2, '0');
    monthInput.value = year + '-' + month;
}

function getDayRules() {
    let rules = {};
    for (let i = 0; i < dayHourInputs.length; i++) {
        let day = Number(dayHourInputs[i].dataset.day);
        rules[day] = Number(dayHourInputs[i].value) || 0;
    }
    return rules;
}

function getDateKey(year, month, day) {
    return year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function updateCellPay(cell, info) {
    let wage = Number(wageInput.value) || 0;
    let payDiv = cell.querySelector('.day-pay');

    if (info.work && info.hours > 0) {
        if (!payDiv) {
            payDiv = document.createElement('div');
            payDiv.className = 'day-pay';
            cell.appendChild(payDiv);
        }
        payDiv.textContent = Math.floor(info.hours * wage).toLocaleString() + '원';
    } else if (payDiv) {
        payDiv.remove();
    }
}

function renderCalendar() {
    let year = currentDate.getFullYear();
    let month = currentDate.getMonth();
    let firstDay = new Date(year, month, 1).getDay();
    let lastDate = new Date(year, month + 1, 0).getDate();
    let prevLastDate = new Date(year, month, 0).getDate();
    let rules = getDayRules();

    calTitle.textContent = year + '년 ' + (month + 1) + '월';
    daysArea.innerHTML = '';

    for (let i = firstDay; i > 0; i--) {
        let emptyCell = document.createElement('div');
        emptyCell.className = 'day-cell other';
        emptyCell.innerHTML = '<div class="cell-top"><span class="day-num">' + (prevLastDate - i + 1) + '</span></div>';
        daysArea.appendChild(emptyCell);
    }

    for (let day = 1; day <= lastDate; day++) {
        let key = getDateKey(year, month, day);
        let dow = new Date(year, month, day).getDay();
        let defaultHour = rules[dow] || 0;

        if (!customDays[key]) {
            customDays[key] = {
                work: defaultHour > 0,
                hours: defaultHour
            };
        }

        let info = customDays[key];
        let cell = document.createElement('div');
        if (info.work) {
            cell.className = 'day-cell';
        } else {
            cell.className = 'day-cell off';
        }

        let topDiv = document.createElement('div');
        topDiv.className = 'cell-top';

        let leftDiv = document.createElement('div');
        leftDiv.className = 'cell-left';

        let numSpan = document.createElement('span');
        numSpan.className = 'day-num';
        numSpan.textContent = day + ' ';

        let checkBox = document.createElement('input');
        checkBox.type = 'checkbox';
        checkBox.checked = info.work;
        checkBox.addEventListener('change', function() {
            info.work = checkBox.checked;
            if (!info.work) {
                info.hours = 0;
            }
            renderCalendar();
        });

        leftDiv.appendChild(numSpan);
        leftDiv.appendChild(checkBox);
        topDiv.appendChild(leftDiv);

        if (info.work) {
            let hourBox = document.createElement('input');
            hourBox.type = 'number';
            hourBox.className = 'hour-input';
            hourBox.value = info.hours;
            hourBox.min = 0;
            hourBox.max = 24;
            hourBox.step = 0.5;
            hourBox.addEventListener('input', function() {
                info.hours = Number(hourBox.value) || 0;
                updateCellPay(cell, info);
                calculateAll();
            });
            topDiv.appendChild(hourBox);
        }

        cell.appendChild(topDiv);
        updateCellPay(cell, info);
        daysArea.appendChild(cell);
    }

    calculateAll();
}

function calculateAll() {
    let year = currentDate.getFullYear();
    let month = currentDate.getMonth();
    let firstDay = new Date(year, month, 1).getDay();
    let lastDate = new Date(year, month + 1, 0).getDate();
    let wage = Number(wageInput.value) || 0;

    let totalHours = 0;
    let weekHours = {};

    for (let day = 1; day <= lastDate; day++) {
        let key = getDateKey(year, month, day);
        let info = customDays[key];
        if (info && info.work && info.hours > 0) {
            totalHours = totalHours + info.hours;
            let weekIndex = Math.floor((firstDay + day - 1) / 7);
            if (!weekHours[weekIndex]) {
                weekHours[weekIndex] = 0;
            }
            weekHours[weekIndex] = weekHours[weekIndex] + info.hours;
        }
    }

    let basePay = totalHours * wage;
    let holidayPay = 0;

    for (let w in weekHours) {
        if (weekHours[w] >= 15) {
            holidayPay = holidayPay + (weekHours[w] / 40) * 8 * wage;
        }
    }

    let totalPay = basePay + holidayPay;

    sumHoursText.textContent = totalHours.toFixed(1) + ' 시간';
    basePayText.textContent = Math.floor(basePay).toLocaleString() + ' 원';
    holidayPayText.textContent = Math.floor(holidayPay).toLocaleString() + ' 원';
    totalPayText.textContent = Math.floor(totalPay).toLocaleString() + ' 원';
}

searchBtn.addEventListener('click', function() {
    let parts = monthInput.value.split('-');
    if (parts.length === 2) {
        currentDate = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
        customDays = {};
        renderCalendar();
    }
});

prevBtn.addEventListener('click', function() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    updateMonthField();
    customDays = {};
    renderCalendar();
});

nextBtn.addEventListener('click', function() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    updateMonthField();
    customDays = {};
    renderCalendar();
});

updateMonthField();
renderCalendar();