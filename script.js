
/* ==============================
   STATISTICS LOGIC
============================== */

const completedTasksElement = document.getElementById("completedTasks");
const totalTasksElement = document.getElementById("totalTasks");
const completionRateElement = document.getElementById("completionRate");
const weeklyTasksElement = document.getElementById("weeklyTasks");

function getLocalDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function updateStatistics() {
    const completed = tasks.filter(task => task.completed).length;
    const total = tasks.length;

    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    // Current week: Monday to Sunday
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const startOfWeek = getLocalDateKey(monday);
    const endOfWeek = getLocalDateKey(sunday);

    const completedThisWeek = tasks.filter(task =>
        task.completed &&
        task.completedAt &&
        task.completedAt >= startOfWeek &&
        task.completedAt <= endOfWeek
    ).length;

    completedTasksElement.textContent = completed;
    totalTasksElement.textContent = total;
    completionRateElement.textContent = rate + "%";
    weeklyTasksElement.textContent = completedThisWeek;

    updateWeeklyChart();
}

function updateWeeklyChart() {
    const weeklyChart = document.getElementById("weeklyChart");

    if (!weeklyChart) return;

    weeklyChart.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const monday = new Date(today);
    monday.setDate(today.getDate() - (today.getDay() + 6) % 7);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    const weeklyData = days.map(function(day, index) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + index);

        const dateKey = getLocalDateKey(date);

        const count = tasks.filter(function(task) {
            return task.completedAt === dateKey;
        }).length;

        return {
            day: day,
            count: count
        };
    });

    const maxTasks = Math.max(1, ...weeklyData.map(day => day.count));

    weeklyData.forEach(function(day) {
        const dayElement = document.createElement("div");
        dayElement.classList.add("chart-day");

        const barContainer = document.createElement("div");
        barContainer.classList.add("chart-bar-container");

        const bar = document.createElement("div");
        bar.classList.add("chart-bar");

        bar.style.height = (day.count / maxTasks * 100) + "%";
        bar.title = day.count + " completed tasks";

        const label = document.createElement("span");
        label.textContent = day.day;

        barContainer.appendChild(bar);
        dayElement.append(barContainer, label);
        weeklyChart.appendChild(dayElement);
    });
}


// ==============================
// DAILY TASKS
// ==============================

const taskInput = document.querySelector("#taskInput");
const addButton = document.querySelector("#addButton");
const taskList = document.querySelector("#taskList");

let tasks = JSON.parse(localStorage.getItem("dailyTasks")) || [];

function saveTasks() {
    localStorage.setItem("dailyTasks", JSON.stringify(tasks));
}

function renderTasks() {
    taskList.innerHTML = "";

    tasks.forEach(function(task, index) {
        const newTask = document.createElement("div");
        newTask.classList.add("task");

        if (task.completed) {
            newTask.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const text = document.createElement("span");
        text.textContent = task.text;

        // TASK DATE
        const dateContainer = document.createElement("label");
        dateContainer.classList.add("task-date-container");

        const dateIcon = document.createElement("span");
        dateIcon.textContent = "▦";

        const dateLabel = document.createElement("span");
        dateLabel.classList.add("task-date-label");

        function updateDateLabel() {
            if (task.date) {
                const date = new Date(task.date + "T12:00:00");

                dateLabel.textContent = date.toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short"
                }).toUpperCase();
            } else {
                dateLabel.textContent = "Add date";
            }
        }

        updateDateLabel();

        const dateInput = document.createElement("input");
        dateInput.type = "date";
        dateInput.classList.add("task-date-picker");
        dateInput.value = task.date || "";

        dateInput.addEventListener("change", function() {
            tasks[index].date = dateInput.value;
            saveTasks();
            renderTasks();
            renderCalendar();
        });

        dateContainer.append(dateIcon, dateLabel, dateInput);

        // DELETE BUTTON
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.classList.add("deleteButton");

        // COMPLETE TASK
        checkbox.addEventListener("change", function() {
            tasks[index].completed = checkbox.checked;

            tasks[index].completedAt = checkbox.checked
                ? getLocalDateKey(new Date())
                : null;

            saveTasks();
            renderTasks();
            renderCalendar();
        });

        // DELETE TASK
        deleteButton.addEventListener("click", function() {
            tasks.splice(index, 1);
            saveTasks();
            renderTasks();
            renderCalendar();
        });

        newTask.append(
            checkbox,
            text,
            dateContainer,
            deleteButton
        );

        taskList.appendChild(newTask);
    });

    updateStatistics();
}


// ADD NEW TASK
addButton.addEventListener("click", function() {
    const taskText = taskInput.value.trim();

    if (taskText === "") return;

    tasks.push({
        text: taskText,
        completed: false,
        date: "",
        completedAt: null
    });

    saveTasks();
    renderTasks();

    taskInput.value = "";
});


// ENTER TO ADD TASK
taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addButton.click();
    }
});

renderTasks();


// ==============================
// DAILY NOTES
// ==============================

const notesGrid = document.getElementById("notes-grid");
const addNoteButton = document.getElementById("add-note");

const noteColorPalettes = {
    rose: [
        "#FBF7F7",
        "#F5EAEA",
        "#F2E5E5",
        "#EEDCDC",
        "#E8D0D0"
    ],
    burgundy: [
        "#F8F1F3",
        "#F1E5E8",
        "#EAD6DC",
        "#DFC0CA",
        "#D3AAB8"
    ],
    sage: [
        "#F4F7F2",
        "#EAF0E7",
        "#DDE7D8",
        "#CFDCC9",
        "#BFD0B8"
    ],
    blue: [
        "#F2F5F9",
        "#E8EEF5",
        "#DCE5F0",
        "#CDD9E8",
        "#B9CADD"
    ],
    lavender: [
        "#F6F3F9",
        "#EEEAF5",
        "#E4DDEF",
        "#D7CDE8",
        "#C8B9DE"
    ]
};

let noteColors = noteColorPalettes.rose;

let notes = JSON.parse(localStorage.getItem("dailyNotes")) || [];

function saveNotes() {
    localStorage.setItem("dailyNotes", JSON.stringify(notes));
}

function renderNotes() {
    notesGrid.innerHTML = "";

    notes.forEach(function(note, index) {
        if (!note.height) note.height = 180;

        const noteCard = document.createElement("div");
        noteCard.classList.add("note-card");
        noteCard.style.backgroundColor = note.color;
        noteCard.style.setProperty("--note-height", note.height + "px");

        const deleteButton = document.createElement("button");
        deleteButton.classList.add("delete-note");
        deleteButton.textContent = "×";

        const title = document.createElement("input");
        title.type = "text";
        title.placeholder = "Title...";
        title.value = note.title;

        const content = document.createElement("textarea");
        content.placeholder = "Write something...";
        content.value = note.content;

        title.addEventListener("input", function() {
            notes[index].title = title.value;
            saveNotes();
        });

        content.addEventListener("input", function() {
            notes[index].content = content.value;
            saveNotes();
        });

        deleteButton.addEventListener("click", function() {
            notes.splice(index, 1);
            saveNotes();
            renderNotes();
        });

        // COLOR SELECTOR
        const colorPicker = document.createElement("div");
        colorPicker.classList.add("note-colors");

        noteColors.forEach(function(color) {
            const colorButton = document.createElement("button");
            colorButton.classList.add("note-color");
            colorButton.style.backgroundColor = color;

            if (note.color === color) {
                colorButton.classList.add("selected");
            }

            colorButton.addEventListener("click", function() {
                notes[index].color = color;
                saveNotes();
                renderNotes();
            });

            colorPicker.appendChild(colorButton);
        });

        // RESIZE HEIGHT
        const resizeHandle = document.createElement("button");
        resizeHandle.classList.add("note-resize");
        resizeHandle.type = "button";
        resizeHandle.setAttribute("aria-label", "Resize note");

        let startY;
        let originalHeight;

        resizeHandle.addEventListener("pointerdown", function(event) {
            event.preventDefault();
            startY = event.clientY;
            originalHeight = note.height;
            resizeHandle.setPointerCapture(event.pointerId);
        });

        resizeHandle.addEventListener("pointermove", function(event) {
            if (!resizeHandle.hasPointerCapture(event.pointerId)) return;

            const heightChange = event.clientY - startY;

            note.height = Math.max(
                180,
                Math.min(600, originalHeight + heightChange)
            );

            noteCard.style.setProperty(
                "--note-height",
                note.height + "px"
            );
        });

        function finishResize(event) {
            if (!resizeHandle.hasPointerCapture(event.pointerId)) return;

            resizeHandle.releasePointerCapture(event.pointerId);
            saveNotes();
        }

        resizeHandle.addEventListener("pointerup", finishResize);
        resizeHandle.addEventListener("pointercancel", finishResize);

        noteCard.append(
            deleteButton,
            title,
            content,
            colorPicker,
            resizeHandle
        );

        notesGrid.appendChild(noteCard);
    });

    saveNotes();
}

function createNote() {
    notes.push({
        title: "",
        content: "",
        color: noteColors[0],
        height: 180
    });

    saveNotes();
    renderNotes();
}

addNoteButton.addEventListener("click", createNote);

renderNotes();


// ==============================
// PAGE NAVIGATION
// ==============================

const navButtons = document.querySelectorAll(".nav-button");
const pageSections = document.querySelectorAll(".page-section");

navButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        const targetSection = button.dataset.section;

        pageSections.forEach(function(section) {
            section.hidden = true;
        });

        document.getElementById(targetSection).hidden = false;

        navButtons.forEach(function(navButton) {
            navButton.classList.remove("active");
        });

        button.classList.add("active");
    });
});


// ==============================
// CALENDAR LOGIC
// ==============================

const calendarGrid = document.getElementById("calendarGrid");
const calendarMonth = document.getElementById("calendarMonth");
const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");
const selectedDateText = document.getElementById("selectedDate");
const selectedDayMessage = document.getElementById("selectedDayMessage");
const calendarEvents = document.getElementById("calendarEvents");

// EVENT ELEMENTS
const addEventButton = document.getElementById("addEventButton");
const eventForm = document.getElementById("eventForm");
const eventInput = document.getElementById("eventInput");
const saveEventButton = document.getElementById("saveEventButton");
const cancelEventButton = document.getElementById("cancelEventButton");

// INDEPENDENT EVENTS
let independentEvents =
    JSON.parse(localStorage.getItem("dailyCalendarEvents")) || [];

function saveIndependentEvents() {
    localStorage.setItem(
        "dailyCalendarEvents",
        JSON.stringify(independentEvents)
    );
}

const today = new Date();

let displayedMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

let selectedDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
);

// CONVERT DATE INTO YYYY-MM-DD
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// RENDER CALENDAR
function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    calendarMonth.textContent = displayedMonth.toLocaleDateString(
        "en-US",
        {
            month: "long",
            year: "numeric"
        }
    );

    const firstDay = new Date(year, month, 1).getDay();
    const startingDay = (firstDay + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // EMPTY SPACES
    for (let i = 0; i < startingDay; i++) {
        const emptyDay = document.createElement("div");
        emptyDay.classList.add("calendar-day", "empty");

        calendarGrid.appendChild(emptyDay);
    }

    // CREATE DAYS
    for (let day = 1; day <= daysInMonth; day++) {
        const dayButton = document.createElement("button");
        dayButton.classList.add("calendar-day");
        dayButton.textContent = day;

        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);

        const isToday = dateKey === getDateKey(today);
        const isSelected = dateKey === getDateKey(selectedDate);

        const dayTasks = tasks.filter(function(task) {
            return task.date === dateKey;
        });

        const dayEvents = independentEvents.filter(function(event) {
            return event.date === dateKey;
        });

        if (isToday) {
            dayButton.classList.add("today");
        }

        if (isSelected) {
            dayButton.classList.add("selected");
        }

        if (dayTasks.length > 0) {
            dayButton.classList.add("has-tasks");
        }

        if (dayEvents.length > 0) {
            dayButton.classList.add("has-events");
        }

        dayButton.addEventListener("click", function() {
            selectedDate = date;
            renderCalendar();
        });

        calendarGrid.appendChild(dayButton);
    }

    updateSelectedDay();
}


// SHOW SELECTED DAY
function updateSelectedDay() {
    const dateKey = getDateKey(selectedDate);

    selectedDateText.textContent = selectedDate.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );

    const dayTasks = tasks.filter(function(task) {
        return task.date === dateKey;
    });

    const dayEvents = independentEvents.filter(function(event) {
        return event.date === dateKey;
    });

    calendarEvents.innerHTML = "";

    const totalItems = dayTasks.length + dayEvents.length;

    if (totalItems === 0) {
        selectedDayMessage.textContent = "No plans for this day yet.";
        return;
    }

    selectedDayMessage.textContent =
        totalItems === 1
            ? "1 plan for this day"
            : totalItems + " plans for this day";

    // SHOW TASKS
    dayTasks.forEach(function(task) {
        const event = document.createElement("div");
        event.classList.add("calendar-event");

        const eventText = document.createElement("span");
        eventText.textContent = task.text;

        if (task.completed) {
            eventText.classList.add("event-completed");
        }

        event.appendChild(eventText);
        calendarEvents.appendChild(event);
    });

    // SHOW INDEPENDENT EVENTS
    dayEvents.forEach(function(calendarEvent) {
        const event = document.createElement("div");
        event.classList.add("calendar-event");

        const eventText = document.createElement("span");
        eventText.textContent = calendarEvent.text;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.classList.add("calendar-event-delete");

        deleteButton.addEventListener("click", function() {
            independentEvents = independentEvents.filter(function(item) {
                return item.id !== calendarEvent.id;
            });

            saveIndependentEvents();
            renderCalendar();
        });

        event.append(eventText, deleteButton);
        calendarEvents.appendChild(event);
    });
}


// ADD EVENT FORM
addEventButton.addEventListener("click", function() {
    eventForm.hidden = false;
    eventInput.focus();
});

cancelEventButton.addEventListener("click", function() {
    eventForm.hidden = true;
    eventInput.value = "";
});


// SAVE EVENT
saveEventButton.addEventListener("click", function() {
    const eventText = eventInput.value.trim();

    if (eventText === "") return;

    independentEvents.push({
        id: Date.now(),
        text: eventText,
        date: getDateKey(selectedDate)
    });

    saveIndependentEvents();

    eventInput.value = "";
    eventForm.hidden = true;

    renderCalendar();
});


// PREVIOUS MONTH
prevMonthButton.addEventListener("click", function() {
    displayedMonth.setMonth(displayedMonth.getMonth() - 1);
    renderCalendar();
});


// NEXT MONTH
nextMonthButton.addEventListener("click", function() {
    displayedMonth.setMonth(displayedMonth.getMonth() + 1);
    renderCalendar();
});


// INITIAL CALENDAR
renderCalendar();


// ==============================
// THEME SETTINGS
// ==============================

const themeSelect = document.getElementById("themeSelect");

function applyTheme(theme) {
    if (theme === "system") {
        const systemDark = window.matchMedia(
            "(prefers-color-scheme: dark)"
        ).matches;

        document.body.classList.toggle("dark-mode", systemDark);
    } else {
        document.body.classList.toggle("dark-mode", theme === "dark");
    }
}

const savedTheme = localStorage.getItem("dailyTheme") || "light";

themeSelect.value = savedTheme;
applyTheme(savedTheme);

themeSelect.addEventListener("change", function() {
    const selectedTheme = themeSelect.value;

    localStorage.setItem("dailyTheme", selectedTheme);
    applyTheme(selectedTheme);
});


// ==============================
// ACCENT COLOR SETTINGS
// ==============================

const accentColorSelect = document.getElementById("accentColorSelect");

function updateNotePalette(color) {
    const newPalette = noteColorPalettes[color] || noteColorPalettes.rose;

    notes.forEach(function(note) {
        let colorIndex = 0;

        for (const palette of Object.values(noteColorPalettes)) {
            const foundIndex = palette.indexOf(note.color);

            if (foundIndex !== -1) {
                colorIndex = foundIndex;
                break;
            }
        }

        note.color = newPalette[colorIndex];
    });

    noteColors = newPalette;

    renderNotes();
}

function applyAccentColor(color) {
    document.body.classList.remove(
        "accent-rose",
        "accent-burgundy",
        "accent-sage",
        "accent-blue",
        "accent-lavender"
    );

    document.body.classList.add("accent-" + color);

    updateNotePalette(color);
}

const savedAccentColor = localStorage.getItem("dailyAccentColor") || "rose";

accentColorSelect.value = savedAccentColor;
applyAccentColor(savedAccentColor);

accentColorSelect.addEventListener("change", function() {
    const selectedColor = accentColorSelect.value;

    localStorage.setItem("dailyAccentColor", selectedColor);
    applyAccentColor(selectedColor);
});
