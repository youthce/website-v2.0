const sections = [...document.querySelectorAll("header[id], section[id]")];
const navLinks = [...document.querySelectorAll(".anchor-link")];

const getAnchorId = (section) => section?.dataset.anchor || section?.id;

const setActiveLink = (id) => {
  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
  });
};

const getActiveSectionId = () => {
  const marker = Math.min(window.innerHeight * 0.34, 260);
  let activeId = sections[0]?.id;

  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= marker) {
      activeId = section.id;
    }
  });

  const isAtBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;

  const activeSection = isAtBottom
    ? sections.at(-1)
    : sections.find((section) => section.id === activeId);

  return getAnchorId(activeSection);
};

let ticking = false;
let lockedAnchorId = null;
let unlockTimer;

const updateActiveSection = () => {
  if (ticking) return;

  ticking = true;
  window.requestAnimationFrame(() => {
    setActiveLink(lockedAnchorId || getActiveSectionId());
    ticking = false;
  });
};

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const id = link.getAttribute("href").slice(1);
    lockedAnchorId = id;
    setActiveLink(id);

    window.clearTimeout(unlockTimer);
    unlockTimer = window.setTimeout(() => {
      lockedAnchorId = null;
      updateActiveSection();
    }, 1200);
  });
});

window.addEventListener("scroll", updateActiveSection, { passive: true });
window.addEventListener("resize", updateActiveSection);
window.addEventListener("load", updateActiveSection);
updateActiveSection();

const initPage17Demo = () => {
  const demo = document.querySelector("[data-page17-demo]");
  if (!demo) return;

  const recordsRoot = demo.querySelector("[data-p17-records]");
  const actionsRoot = demo.querySelector("[data-p17-actions]");
  const rowsRoot = demo.querySelector("[data-p17-prescription-rows]");
  const statusRoot = demo.querySelector("[data-p17-record-status]");
  const toastRoot = demo.querySelector("[data-p17-toast]");
  const dateRangeRoot = demo.querySelector("[data-p17-date-range]");

  const records = [
    {
      type: "training",
      title: "侧弯运动康复三阶段",
      state: "进行中",
      stateTone: "is-running",
      date: "2025-10-04 至 2025-09-10 (7天)",
      meta: "2条记录",
      progress: 78,
      progressLabel: "用时9分钟 78%",
    },
    {
      type: "training",
      title: "侧弯运动康复三阶段",
      state: "进行中",
      stateTone: "is-running",
      date: "2025-10-02 至 2025-09-10 (7天)",
      meta: "9个动作",
      progress: 100,
      progressLabel: "用时12分钟 100%",
    },
    {
      type: "check",
      title: "左15°, 右14°",
      state: "侧弯 II 度",
      stateTone: "is-alert",
      date: "2025-10-02 10:31:46",
      meta: "ATR检测",
      progress: 64,
      progressLabel: "风险评估 64%",
    },
    {
      type: "prescription",
      title: "核心加强训练",
      state: "已完成",
      stateTone: "is-done",
      date: "2025-09-22 至 2025-09-29 (7天)",
      meta: "6条记录",
      progress: 92,
      progressLabel: "完成度 92%",
    },
    {
      type: "check",
      title: "脊柱姿态复查",
      state: "已完成",
      stateTone: "is-done",
      date: "2025-09-18 09:42:12",
      meta: "复查结果",
      progress: 88,
      progressLabel: "稳定度 88%",
    },
  ];

  const actionGroups = {
    trunk: ["平板支撑", "死虫式", "鸟狗式", "猫牛式", "腹式呼吸", "跪姿卷腹"],
    upper: ["变式仰卧起坐", "俯卧颈椎拉伸", "俯卧交替提膝", "凯格尔运动", "俯卧颈椎拉伸", "凯格尔运动"],
    lower: ["臀桥", "侧卧抬腿", "靠墙静蹲", "蚌式开合", "弓步拉伸", "单腿站立"],
    shoulder: ["肩胛后缩", "弹力带外旋", "墙天使", "俯身划船", "肩部绕环", "胸椎伸展"],
    neck: ["下巴回收", "颈侧拉伸", "颈部等长", "胸锁乳突肌放松", "颈椎伸展", "坐姿肩颈放松"],
  };

  let activeTab = "all";
  let selectedRecordIndex = 0;
  let activeCategory = "upper";
  let selectedActions = new Set(["变式仰卧起坐", "俯卧颈椎拉伸", "俯卧交替提膝", "凯格尔运动"]);
  let prescriptionRows = [
    { id: "raise", name: "变式仰卧起坐", sets: 5 },
    { id: "neck", name: "俯卧颈椎拉伸", sets: 10 },
    { id: "knee", name: "俯卧交替提膝", sets: 10 },
    { id: "kegel", name: "凯格尔运动", sets: 10 },
    { id: "raise-2", name: "变式仰卧起坐", sets: 10 },
  ];

  const getVisibleRecords = () =>
    activeTab === "all" ? records : records.filter((record) => record.type === activeTab);

  const showToast = (message) => {
    toastRoot.textContent = message;
    toastRoot.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => {
      toastRoot.classList.remove("is-visible");
    }, 1800);
  };

  const renderRecords = () => {
    const visibleRecords = getVisibleRecords();
    selectedRecordIndex = Math.min(selectedRecordIndex, Math.max(visibleRecords.length - 1, 0));

    recordsRoot.innerHTML = visibleRecords
      .map((record, index) => {
        const isSelected = index === selectedRecordIndex;
        return `
          <button type="button" class="p17-record${isSelected ? " is-selected" : ""}" data-p17-record="${index}">
            <span class="p17-record-header">
              <span class="p17-record-title">${record.title}</span>
              <span class="p17-record-state ${record.stateTone}">${record.state}</span>
            </span>
            <span class="p17-record-meta">
              <span>${record.date}</span>
              <span>${record.meta}</span>
            </span>
            <span class="p17-record-progress">
              <span class="p17-progress-track"><span class="p17-progress-bar" style="width: ${record.progress}%"></span></span>
              <span>${record.progressLabel}</span>
            </span>
          </button>
        `;
      })
      .join("");

    statusRoot.textContent = visibleRecords.length
      ? `第 ${selectedRecordIndex + 1}/${visibleRecords.length} 条`
      : "暂无记录";
  };

  const renderActions = () => {
    actionsRoot.innerHTML = actionGroups[activeCategory]
      .map((name, index) => {
        const id = `${activeCategory}-${index}`;
        return `
          <button type="button" class="p17-action-card${selectedActions.has(name) ? " is-selected" : ""}" data-p17-action="${name}" aria-pressed="${selectedActions.has(name)}">
            <span class="p17-thumb" aria-hidden="true"></span>
            <strong>${name}</strong>
          </button>
        `;
      })
      .join("");
  };

  const renderRows = () => {
    rowsRoot.innerHTML = prescriptionRows
      .map(
        (row, index) => `
          <div class="p17-table-row" role="row" data-p17-row="${row.id}">
            <span>${index + 1}</span>
            <span>${row.name}</span>
            <span class="p17-stepper">
              <button type="button" data-p17-step="${row.id}" data-step-dir="-1" aria-label="减少 ${row.name} 组数">-</button>
              <output>${row.sets}</output>
              <button type="button" data-p17-step="${row.id}" data-step-dir="1" aria-label="增加 ${row.name} 组数">+</button>
            </span>
            <button type="button" class="p17-row-delete" data-p17-delete="${row.id}">删除</button>
          </div>
        `,
      )
      .join("");
  };

  const selectRecord = (index) => {
    const visibleRecords = getVisibleRecords();
    if (!visibleRecords.length) return;
    selectedRecordIndex = (index + visibleRecords.length) % visibleRecords.length;
    renderRecords();
  };

  demo.querySelectorAll("[data-p17-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.p17Tab;
      selectedRecordIndex = 0;
      demo.querySelectorAll("[data-p17-tab]").forEach((tabButton) => {
        const isActive = tabButton === button;
        tabButton.classList.toggle("is-active", isActive);
        tabButton.setAttribute("aria-selected", String(isActive));
      });
      renderRecords();
    });
  });

  recordsRoot.addEventListener("click", (event) => {
    const recordButton = event.target.closest("[data-p17-record]");
    if (!recordButton) return;
    selectRecord(Number(recordButton.dataset.p17Record));
  });

  recordsRoot.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      selectRecord(selectedRecordIndex + (event.deltaY > 0 ? 1 : -1));
    },
    { passive: false },
  );

  demo.querySelector("[data-p17-prev]").addEventListener("click", () => {
    selectRecord(selectedRecordIndex - 1);
  });

  demo.querySelector("[data-p17-next]").addEventListener("click", () => {
    selectRecord(selectedRecordIndex + 1);
  });

  demo.querySelectorAll("[data-p17-category]").forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.p17Category;
      demo.querySelectorAll("[data-p17-category]").forEach((categoryButton) => {
        categoryButton.classList.toggle("is-active", categoryButton === button);
      });
      renderActions();
    });
  });

  actionsRoot.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-p17-action]");
    if (!actionButton) return;

    const actionName = actionButton.dataset.p17Action;
    if (selectedActions.has(actionName)) {
      selectedActions.delete(actionName);
      prescriptionRows = prescriptionRows.filter((row) => row.name !== actionName);
    } else {
      selectedActions.add(actionName);
      prescriptionRows = [
        ...prescriptionRows,
        { id: `${actionName}-${Date.now()}`, name: actionName, sets: 10 },
      ];
    }

    renderActions();
    renderRows();
  });

  rowsRoot.addEventListener("click", (event) => {
    const stepButton = event.target.closest("[data-p17-step]");
    const deleteButton = event.target.closest("[data-p17-delete]");

    if (stepButton) {
      const row = prescriptionRows.find((item) => item.id === stepButton.dataset.p17Step);
      if (!row) return;
      row.sets = Math.max(1, Math.min(20, row.sets + Number(stepButton.dataset.stepDir)));
      renderRows();
      return;
    }

    if (deleteButton) {
      const row = prescriptionRows.find((item) => item.id === deleteButton.dataset.p17Delete);
      prescriptionRows = prescriptionRows.filter((item) => item.id !== deleteButton.dataset.p17Delete);
      if (row && !prescriptionRows.some((item) => item.name === row.name)) {
        selectedActions.delete(row.name);
      }
      renderActions();
      renderRows();
    }
  });

  demo.querySelectorAll("[data-p17-duration]").forEach((button) => {
    button.addEventListener("click", () => {
      const daysByDuration = {
        一周: 7,
        两周: 14,
        一个月: 30,
        两个月: 60,
      };
      const duration = button.dataset.p17Duration;
      demo.querySelectorAll("[data-p17-duration]").forEach((durationButton) => {
        const isActive = durationButton === button;
        durationButton.classList.toggle("is-active", isActive);
        durationButton.setAttribute("aria-pressed", String(isActive));
      });
      dateRangeRoot.innerHTML = `2025-10-07 - 2025-10-14 <span>共${daysByDuration[duration]}天</span>`;
    });
  });

  demo.querySelector("[data-p17-submit]").addEventListener("click", () => {
    showToast(`已生成 ${prescriptionRows.length} 个训练动作的处方方案`);
  });

  demo.querySelector(".p17-back").addEventListener("click", () => {
    showToast("已返回患者列表视图");
  });

  renderRecords();
  renderActions();
  renderRows();
};

initPage17Demo();

const initPage17Cutout = () => {
  const cutout = document.querySelector("[data-page17-cutout]");
  if (!cutout) return;

  const frameImage = cutout.querySelector("[data-page17-frame]");
  const successLayer = cutout.querySelector("[data-page17-success-layer]");

  const frameImages = {
    all: "./assets/portfolio/page-17-interactive/page-17-base.png",
    check: "./assets/portfolio/page-17-interactive/page-17-base.png",
    prescription: "./assets/portfolio/page-17-interactive/page-17-state-prescription.png",
    training: "./assets/portfolio/page-17-interactive/page-17-state-training.png",
  };

  Object.values(frameImages).forEach((src) => {
    const image = new Image();
    image.src = src;
  });

  const setFrameState = (state) => {
    const src = frameImages[state] || frameImages.all;
    if (frameImage.getAttribute("src") !== src) {
      frameImage.src = src;
    }
  };

  cutout.querySelectorAll("[data-page17-state]").forEach((button) => {
    button.addEventListener("click", () => {
      setFrameState(button.dataset.page17State);
    });
  });

  cutout.querySelector("[data-page17-success]").addEventListener("click", () => {
    successLayer.hidden = false;
  });

  cutout.querySelector("[data-page17-success-close]").addEventListener("click", () => {
    successLayer.hidden = true;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      successLayer.hidden = true;
    }
  });
};

initPage17Cutout();
