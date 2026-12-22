// On a phone the big table shows Portal beside one launcher at a time, chosen from the menu above it.
const table = document.querySelector(".compare--full table, .compare--five table"),
  menu = document.querySelector("#rival"),
  names = [...table.tHead.rows[0].cells].slice(2).map((c) => c.textContent.trim());
menu.append(...names.map((n, i) => new Option(n, i)));
const show = () => {
  for (const row of table.tBodies[0].rows) [...row.cells].slice(2).forEach((c, i) => c.classList.toggle("is-rival", i === +menu.value));
};
table.classList.add("is-one");
menu.addEventListener("change", show);
menu.parentElement.hidden = false;
show();
