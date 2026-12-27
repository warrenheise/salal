// Name that animal: shows the suggest stage, or the three finalists and the results, from the poll service.
(() => {
  const box = document.getElementById("vote"), api = box.dataset.api, poll = box.dataset.poll;
  const $ = id => document.getElementById(id);
  let voter = null;
  try { voter = localStorage.getItem("salal-voter"); if (!/^[0-9a-f-]{36}$/.test(voter || "")) { voter = crypto.randomUUID(); localStorage.setItem("salal-voter", voter); } }
  catch { voter = crypto.randomUUID(); }
  const when = iso => new Date(iso).toLocaleString(undefined, { weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

  function draw(d) {
    if (d.title) $("title").textContent = d.title;
    if (d.state === "suggest") return; // the page already shows how to suggest a name
    $("suggest").hidden = true; $("poll").hidden = false;
    const list = $("choices"); list.textContent = "";
    const showing = d.counts !== null;
    d.names.forEach((name, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "choice" + (d.mine === i ? " mine" : "");
      b.disabled = d.state !== "open" || d.mine !== null;
      const fill = document.createElement("span"); fill.className = "fill";
      const n = document.createElement("span"); n.className = "n"; n.textContent = name + (d.mine === i ? " ✓" : "");
      b.append(fill, n);
      if (showing) {
        const pc = d.total ? Math.round(100 * d.counts[i] / d.total) : 0;
        const p = document.createElement("span"); p.className = "pc"; p.textContent = pc + " %";
        b.append(p); requestAnimationFrame(() => fill.style.width = pc + "%");
      }
      b.addEventListener("click", () => cast(i));
      list.append(b);
    });
    const s = $("status");
    if (d.state === "soon") { $("lead").textContent = "The finalists are in."; s.textContent = "Voting opens " + when(d.opens) + "."; }
    else if (d.state === "closed") { $("lead").textContent = "Voting has closed."; s.textContent = d.total + (d.total === 1 ? " vote" : " votes") + ". Thanks to everyone who voted."; }
    else if (d.mine !== null) { $("lead").textContent = "Thanks for voting!"; s.textContent = "Voting closes " + when(d.closes) + ". " + d.total + (d.total === 1 ? " vote" : " votes") + " so far."; }
    else { $("lead").textContent = "Pick your favourite. One vote each."; s.textContent = "Voting closes " + when(d.closes) + "."; }
  }
  let last = null;
  async function load() {
    try { const r = await fetch(`${api}/poll/${poll}?voter=${voter}`); if (r.ok) { last = await r.json(); draw(last); } } catch {}
  }
  async function cast(i) {
    $("status").textContent = "Sending…";
    try {
      const r = await fetch(`${api}/poll/${poll}/vote`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ voter, choice: i }) });
      const d = await r.json();
      if (!r.ok) { $("status").textContent = d.error || "That didn't work. Try again."; return; }
      draw({ ...last, ...d });
    } catch { $("status").textContent = "That didn't work. Check your connection and try again."; }
  }
  load();
})();
