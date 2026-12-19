// 第15週：メモアプリ（開始コード）
// 第14週で作った storage.ts（save / load）を使います。ここから一緒に実装していきます

import { save, load } from "./storage.ts";

// メモオブジェクトの型定義
interface Memo{
    id: number;
    text: string;
}

// 各状態
let memos: Memo[] = []
let nextId: number = 1;

// 対象のDOM対象
const memoInput = document.getElementById("memoInput") as HTMLInputElement;
const addBtn = document.getElementById("addBtn") as HTMLButtonElement;
const memoList = document.getElementById("memoList") as HTMLUListElement;
const saved = load<Memo[]>("memos");

function init():void{
    // メモが存在する場合は保存する
    if(saved != null){
        // メモ
        if(memos.length > 0){
            const memoIds = memos.map(m => m.id)
            nextId = Math.max(...memoIds) + 1;
        }
    }
    // 描画処理
    render()
}

function render():void{
    memoList.innerHTML = ""

    if(memos.length == 0){
        const emptyLi = document.createElement("Li");
        emptyLi.className = "empty-message";
        emptyLi.textContent = "メモがありません";
        memoList.appendChild(emptyLi);
        return;
    }
    memos.forEach((memo) => {
        const li = document.createElement("li");
        li.className = "memo-item";
        const textSpan = document.createElement("span");
        textSpan.className = "memo-text";
        textSpan.textContent = memo.text;

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "削除";
        deleteBtn.dataset.id = String(memo.id);
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);
        memoList.appendChild(li);
    });
}

function addMemo():void{
    const text = memoInput.value.trim();
    if(text === ""){
        return;
    }

    const newMemo:Memo = {
        id:nextId++,
        text:text
    };

    memos.push(newMemo);
    save("memos", memos);
    memoInput.value = "";
    render() ;
}

function deleteMemo(id:number):void{
    memos = memos.filter((memo) => memo.id != id);
    save("memos", memos);
    render();
}

addBtn.addEventListener("click", addMemo);
memoInput.addEventListener("keypress", (event: KeyboardEvent) => {
    if(event.key === "Enter"){
        addMemo();
    }
});

memoList.addEventListener("click", (event:MouseEvent) => {
    const target = event.target as HTMLElement;
    if(target.classList.contains("delete-btn")){
        const id = Number(target.dataset.id);
        deleteMemo(id);
    }
});

init();



