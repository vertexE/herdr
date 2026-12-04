import { View, div, svg, image } from "gpui-kit";
import { spaces, panes, run, theme, props, closeOverlay } from "herdr";

// Same as the agents mod: drops a status glyph, keeps a leading bracket or quote.
const clean = (s) => (s ?? "").replace(/^[^\p{L}\p{N}\p{Ps}\p{Pi}]+/u, "").replace(/^\[ [!.] \] /, "").trim();

// A tab Herdr named (unnamed, or after its program) follows its agent's live
// title, as the agents list does; a name the person gave stays.
function label(tab, lead) {
  const prog = lead?.program?.name;
  const base = tab.named ? tab.name : prog ?? "Terminal";
  if (!lead?.program?.agent) return base;
  const live = clean(lead.title);
  // clean() would strip a path's leading ~ or /: test the title with only its status glyph gone.
  const path = /^[~/]|^[A-Za-z]:\\/.test((lead.title ?? "").replace(/^[^\p{L}\p{N}~/]+/u, ""));
  const telling = live && live !== lead.terminal && live !== prog && !path && !live.includes("@") && live.toLowerCase() !== lead.program.key;
  return (tab.name === prog || !tab.named) && telling ? live : base;
}

function directoryGroups() {
  const all = panes();
  const groups = new Map();
  for (const space of spaces()) for (const tab of space.tabs) {
    const members = all.filter(p => p.tab === tab.id);
    for (const pane of members.length ? members : [null]) {
      const folder = pane?.cwd || space.folder || "~";
      const key = JSON.stringify([space.machine, folder]);
      if (!groups.has(key)) groups.set(key, { key, folder, name: folder.replace(/\\/g, "/").split("/").filter(Boolean).pop() || "/", entries: [], active: false });
      const group = groups.get(key);
      group.entries.push({ tab, pane, space });
      group.active ||= space.active && tab.active && (pane?.focused || members.length <= 1);
    }
  }
  return [...groups.values()];
}

function instanceIcon(entry, t) {
  const program = entry.pane?.program;
  const status = entry.pane?.status ?? entry.tab.status;
  const color = t[status] ?? t.muted;
  if (status === "working") return svg("mods/workspace-chrome/spinner.svg").size(13).text_color(color).spin(900);
  if (program?.icon) return program.tint ? svg(program.icon).size(14).text_color(color) : image(program.icon).size(14);
  return div().text_color(color).child("▣");
}

export default class DirectorySwitcher extends View {
  init(_props, cx) {
    this.groupKey = props()?.group;
    this.row = 0;
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  choose(entry) {
    if (!entry) return;
    closeOverlay(props().overlay);
    run("tab.select", { id: entry.tab.id });
    if (entry.pane) run("pane.focus", { pane: entry.pane.pane });
  }

  renderSwitcher() {
    const t = theme(), groups = directoryGroups();
    let index = groups.findIndex(g => g.key === this.groupKey);
    if (index < 0) index = Math.max(0, groups.findIndex(g => g.active));
    const group = groups[index];
    this.groupKey = group?.key;
    const entries = group?.entries ?? [];
    this.row = Math.max(0, Math.min(this.row, entries.length - 1));
    return div().id("directory-switcher").track_focus(this.handle).flex().flex_col().p(10).gap(4).bg(t.popover).text_color(t.foreground).text_size(13)
      .on_key_down((e, cx) => {
        if (e.key === "escape" || e.key === "q" || (e.key === "t" && e.modifiers.control)) closeOverlay(props().overlay);
        else if (["left", "h", "right", "l"].includes(e.key) && groups.length) {
          const delta = ["left", "h"].includes(e.key) ? -1 : 1;
          this.groupKey = groups[(index + delta + groups.length) % groups.length].key;
          this.row = 0;
        } else if ((e.key === "down" || (e.key === "n" && e.modifiers.control)) && entries.length) this.row = (this.row + 1) % entries.length;
        else if ((e.key === "up" || (e.key === "p" && e.modifiers.control)) && entries.length) this.row = (this.row + entries.length - 1) % entries.length;
        else if (e.key === "enter") this.choose(entries[this.row]);
        else if (/^[1-9]$/.test(e.key)) this.choose(entries[Number(e.key) - 1]);
        else return;
        cx.stop_propagation(); cx.notify();
      })
      .child(div().px(8).py(6).font_semibold().child(group?.folder ?? "No instances"))
      .children(entries.map((entry, i) => div().id("instance-" + i).flex().items_center().gap(9).px(8).py(8).rounded(6)
        .when(i === this.row, el => el.bg(t.selected)).hover(el => el.bg(t.hover)).cursor_pointer()
        .on_click(() => this.choose(entry))
        .child(div().text_color(t.dim).child(i < 9 ? String(i + 1) : "·"))
        .child(instanceIcon(entry, t))
        .child(div().flex_1().truncate().child(label(entry.tab, entry.pane)))
        .child(div().text_size(11).text_color(t[entry.pane?.status ?? entry.tab.status] ?? t.dim)
          .child(entry.pane?.status ?? entry.tab.status ?? "idle"))))
      .child(div().px(8).pt(8).text_size(11).text_color(t.dim).child("←/→ or h/l directory · ↑/↓ or Ctrl-N/P instance · Enter select · Esc close"));
  }

  render() {
    return this.renderSwitcher();
  }
}
