// Templater のユーザースクリプト: コールアウトを、実際の見た目（色・アイコン）で選んで挿入する。
// 使い方: テンプレートに次を書く。
//   <%*
//   const c = await tp.user.callout(tp);
//   if (c) tR += `> [!${c}]\n> `;
//   %>
// 自作のコールアウトを増やしたら、下の ITEMS に ["ID", "表示名"] を1行足す。
// ID は CSS の .callout[data-callout="ID"] と同じ名前にする。

const ITEMS = [
  ["note", "Note"],
  ["abstract", "Abstract"],
  ["info", "Info"],
  ["todo", "Todo"],
  ["tip", "Tip"],
  ["success", "Success"],
  ["question", "Question"],
  ["warning", "Warning"],
  ["failure", "Failure"],
  ["danger", "Danger"],
  ["bug", "Bug"],
  ["example", "Example"],
  ["quote", "Quote"],
];

module.exports = (tp) =>
  new Promise((resolve) => {
    // ユーザースクリプトでは require("obsidian") が使えないので、Templater が渡す tp.obsidian を使う
    const obs = tp && tp.obsidian;
    if (!obs || !obs.SuggestModal || !obs.setIcon) {
      throw new Error("tp.obsidian が使えません（Templater が古い可能性）");
    }
    const { SuggestModal, setIcon } = obs;

    class CalloutModal extends SuggestModal {
      constructor(app) {
        super(app);
        this.chosen = false;
        this.setPlaceholder("コールアウトを選ぶ");
      }

      getSuggestions(query) {
        const q = query.toLowerCase();
        return ITEMS.filter(([id, label]) => (id + label).toLowerCase().includes(q));
      }

      renderSuggestion([id, label], el) {
        const callout = el.createDiv({ cls: "callout", attr: { "data-callout": id } });
        const title = callout.createDiv({ cls: "callout-title" });
        const icon = title.createDiv({ cls: "callout-icon" });
        const name = getComputedStyle(callout).getPropertyValue("--callout-icon").trim();
        setIcon(icon, name || "pencil");
        title.createDiv({ cls: "callout-title-inner", text: label });
      }

      onChooseSuggestion([id]) {
        this.chosen = true;
        resolve(id);
      }

      // 選ばずに閉じたら null を返す（onClose は選択より先に呼ばれるので、1拍遅らせて判定する）
      onClose() {
        setTimeout(() => {
          if (!this.chosen) resolve(null);
        }, 0);
      }
    }

    new CalloutModal(tp.app ?? app).open();
  });
