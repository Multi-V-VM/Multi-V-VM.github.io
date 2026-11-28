(() => {
  "use strict";
  const header = document.querySelector(".mv-header");
  const toggle = document.querySelector(".mv-menu-toggle");
  const menu = document.querySelector("#mv-menu");
  if (header && toggle && menu) {
    header.classList.add("is-enhanced");
    const closeMenu = () => {
      header.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };
    toggle.addEventListener("click", () => {
      const open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
    const desktop = window.matchMedia("(min-width: 821px)");
    const syncMenu = () => { toggle.hidden = desktop.matches; closeMenu(); };
    desktop.addEventListener("change", syncMenu);
    syncMenu();
  }
  const stages = [
    ["01 / CHECKPOINT", "Pause at a stable point and serialize the state needed to continue."],
    ["02 / TRANSFER", "Move the checkpoint to a host with a compatible module and runtime."],
    ["03 / RESUME", "Restore memory, rebuild the WASI context, and continue from the saved stack."],
  ];
  const steps = document.querySelectorAll(".mv-step");
  steps.forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.step);
    steps.forEach((step) => {
      step.classList.toggle("is-active", step === button);
      step.setAttribute("aria-pressed", String(step === button));
    });
    document.querySelector(".mv-state-view").dataset.migrationStage = String(index);
    document.querySelector("#mv-stage-label").textContent = stages[index][0];
    document.querySelector("#mv-stage-description").textContent = stages[index][1];
    document.querySelector("#mv-source-host").classList.toggle("is-active", index === 0);
    document.querySelector("#mv-target-host").classList.toggle("is-active", index === 2);
  }));
  const tabs = [...document.querySelectorAll("[data-code-tab]")];
  const panels = [...document.querySelectorAll(".mv-code-body [role='tabpanel']")];
  const copy = document.querySelector(".mv-copy");
  const status = document.querySelector("#mv-copy-status");
  const selectTab = (tab) => {
    tabs.forEach((item) => {
      item.setAttribute("aria-selected", String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    panels.forEach((panel) => { panel.hidden = panel.id !== tab.getAttribute("aria-controls"); });
    status.textContent = "";
  };
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  });
  if (copy) {
    copy.hidden = false;
    copy.addEventListener("click", async () => {
      const code = panels.find((panel) => !panel.hidden).querySelector("code");
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        status.textContent = "Copied to clipboard";
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(code);
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Code selected. Use your device's copy command.";
      }
    });
  }
})();
