document.addEventListener("DOMContentLoaded", () => {
  const LOCAL_STORAGE_KEY = "localLionList";
  const SESSION_STORAGE_KEY = "sessionLionList";

  const lionList = [];

  const summaryGrid = document.querySelector(".summary-grid");
  const detailList = document.querySelector(".detail-list");
  const addToggleButton = document.querySelector("#add-toggle-button");
  const deleteLastButton = document.querySelector("#delete-last-button");
  const totalCount = document.querySelector("#total-count");
  const formPanel = document.querySelector("#form-panel");
  const addForm = document.querySelector("#add-lion-form");
  const cancelButton = document.querySelector("#cancel-button");

  const saveLocalButton = document.querySelector("#save-local-button");
  const loadLocalButton = document.querySelector("#load-local-button");
  const saveSessionButton = document.querySelector("#save-session-button");
  const loadSessionButton = document.querySelector("#load-session-button");
  const localStorageText = document.querySelector("#local-storage-text");
  const sessionStorageText = document.querySelector("#session-storage-text");

  function createId(index) {
    return `lion-${Date.now()}-${index}`;
  }

  function getRoleByPart(part) {
    const roleMap = {
      Frontend: "프론트엔드 개발자",
      Backend: "백엔드 개발자",
      Design: "프로덕트 디자이너",
    };

    return roleMap[part] || part;
  }

  function normalizePart(roleText) {
    if (roleText.includes("디자이너") || roleText.includes("Design")) {
      return "Design";
    }

    if (roleText.includes("백엔드") || roleText.includes("서버") || roleText.includes("Backend")) {
      return "Backend";
    }

    return "Frontend";
  }

  function splitTechs(value) {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function clearErrors() {
    addForm.querySelectorAll(".error-message").forEach((error) => {
      error.textContent = "";
    });
  }

  function validateForm() {
    clearErrors();

    let isValid = true;
    const requiredFields = addForm.querySelectorAll("[data-required='true']");

    requiredFields.forEach((field) => {
      if (!field.value.trim()) {
        const error = addForm.querySelector(`[data-error-for='${field.id}']`);

        if (error) {
          error.textContent = "필수 입력값입니다.";
        }

        isValid = false;
      }
    });

    return isValid;
  }

  function updateTotalCount() {
    totalCount.textContent = `총 ${lionList.length}명`;
  }

  function getStorageData(storage, key) {
    const data = storage.getItem(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data);
  }

  function updateStorageView() {
    const localData = getStorageData(localStorage, LOCAL_STORAGE_KEY);
    const sessionData = getStorageData(sessionStorage, SESSION_STORAGE_KEY);

    localStorageText.textContent = localData ? `총 ${localData.length}명 저장됨` : "없음";
    sessionStorageText.textContent = sessionData ? `총 ${sessionData.length}명 저장됨` : "없음";
  }

  function saveToLocalStorage() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(lionList));
    updateStorageView();
  }

  function saveToSessionStorage() {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(lionList));
    updateStorageView();
  }

  function loadFromLocalStorage() {
    const data = getStorageData(localStorage, LOCAL_STORAGE_KEY);

    if (!data) {
      return;
    }

    lionList.length = 0;

    data.forEach((lion) => {
      lionList.push(lion);
    });

    render();
    updateStorageView();
  }

  function loadFromSessionStorage() {
    const data = getStorageData(sessionStorage, SESSION_STORAGE_KEY);

    if (!data) {
      return;
    }

    lionList.length = 0;

    data.forEach((lion) => {
      lionList.push(lion);
    });

    render();
    updateStorageView();
  }

  function createSummaryCard(lion) {
    const li = document.createElement("li");
    li.className = `summary-card${lion.isMe ? " summary-card--me" : ""}`;
    li.dataset.id = lion.id;

    li.innerHTML = `
      <article>
        <figure class="profile-figure">
          <img src="${lion.profileImage}" alt="${lion.name} 프로필 이미지" />
          <figcaption class="badge">${lion.techs[0] || "관심 기술"}</figcaption>
        </figure>
        <div class="summary-card__body">
          <h3>${lion.name}</h3>
          <p class="role">${lion.role}</p>
          <p>${lion.summary}</p>
        </div>
      </article>
    `;

    return li;
  }

  function createDetailCard(lion, index) {
    const article = document.createElement("article");
    article.className = "detail-card";
    article.id = `person-${index + 1}`;
    article.dataset.id = lion.id;

    article.innerHTML = `
      <header class="detail-card__header">
        <h3>${lion.name}</h3>
        <p>${lion.role}</p>
      </header>
      <div class="detail-card__content">
        <p><strong>동아리명</strong> 멋쟁이사자처럼</p>
        <p><strong>자기소개</strong> ${lion.introduction}</p>
        <p><strong>관심 기술 목록</strong></p>
        <ul>
          ${lion.techs.map((tech) => `<li>${tech}</li>`).join("")}
        </ul>
        <div class="contact-box">
          <p><strong>이메일</strong> ${lion.email}</p>
          <p><strong>웹사이트</strong> ${lion.website}</p>
          <p><strong>휴대전화</strong> ${lion.phone}</p>
        </div>
        <p><strong>한 마디</strong> ${lion.message}</p>
      </div>
    `;

    return article;
  }

  function render() {
    summaryGrid.innerHTML = "";
    detailList.innerHTML = "";

    lionList.forEach((lion, index) => {
      summaryGrid.appendChild(createSummaryCard(lion));
      detailList.appendChild(createDetailCard(lion, index));
    });

    updateTotalCount();
  }

  function initializeFromExistingCards() {
    const summaryCards = Array.from(document.querySelectorAll(".summary-card"));
    const detailCards = Array.from(document.querySelectorAll(".detail-card"));

    summaryCards.forEach((card, index) => {
      const detailCard = detailCards[index];

      const name = card.querySelector("h3")?.textContent.trim() || "이름 없음";
      const role = card.querySelector(".role")?.textContent.trim() || "Frontend";
      const summary = card.querySelector(".summary-card__body p:last-child")?.textContent.trim() || "";
      const image = card.querySelector("img")?.getAttribute("src") || "./profile.jpg";

      const techs = Array.from(detailCard?.querySelectorAll("ul li") || []).map((li) => {
        return li.textContent.trim();
      });

      const introText =
        detailCard
          ?.querySelector(".detail-card__content p")
          ?.textContent.replace("한 줄 소개", "")
          .trim() || summary;

      lionList.push({
        id: createId(index),
        name,
        part: normalizePart(role),
        role,
        summary,
        introduction: introText,
        techs: techs.length ? techs : [card.querySelector(".badge")?.textContent.trim() || "HTML"],
        email: `${name}@likelion.org`,
        phone: "010-0000-0000",
        website: "https://likelion.net",
        message: "함께 성장하는 개발자가 되겠습니다.",
        profileImage: image,
        isMe: card.classList.contains("summary-card--me"),
      });
    });
  }

  function openForm() {
    formPanel.hidden = false;
    addToggleButton.setAttribute("aria-expanded", "true");
  }

  function closeForm() {
    formPanel.hidden = true;
    addToggleButton.setAttribute("aria-expanded", "false");
    addForm.reset();
    clearErrors();
  }

  addToggleButton.addEventListener("click", () => {
    if (formPanel.hidden) {
      openForm();
    } else {
      closeForm();
    }
  });

  cancelButton.addEventListener("click", closeForm);

  addForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData = new FormData(addForm);
    const part = formData.get("part");
    const techs = splitTechs(formData.get("techs"));

    lionList.push({
      id: createId(lionList.length),
      name: formData.get("name").trim(),
      part,
      role: getRoleByPart(part),
      summary: formData.get("summary").trim(),
      introduction: formData.get("introduction").trim(),
      techs,
      email: formData.get("email").trim(),
      phone: formData.get("phone").trim(),
      website: formData.get("website").trim(),
      message: formData.get("message").trim(),
      profileImage: "./profile.jpg",
      isMe: false,
    });

    render();
    closeForm();
  });

  deleteLastButton.addEventListener("click", () => {
    if (lionList.length === 0) {
      return;
    }

    lionList.pop();
    render();
  });

  saveLocalButton.addEventListener("click", saveToLocalStorage);
  loadLocalButton.addEventListener("click", loadFromLocalStorage);
  saveSessionButton.addEventListener("click", saveToSessionStorage);
  loadSessionButton.addEventListener("click", loadFromSessionStorage);

  initializeFromExistingCards();
  render();
  updateStorageView();
});