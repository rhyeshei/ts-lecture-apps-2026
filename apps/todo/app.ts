import { save, load } from "./storage.ts";

// Todoの型定義
interface Todo {
  id: number
  text: string
  completed: boolean
  createdAt: string
}
type FilterType = "all" | "active" | "completed"
let currentFilter: FilterType = "all"

// 状態 + 初期値
let todos: Todo[] = []
let nextId = 1

// DOM要素
const todoInput = document.getElementById("todoInput") as HTMLInputElement
const addBtn = document.getElementById("addBtn") as HTMLButtonElement
const todoList = document.getElementById("todoList") as HTMLUListElement
const remainingEl = document.getElementById("remaining") as HTMLSpanElement
const filterAll = document.getElementById("filterAll") as HTMLButtonElement
const filterActive = document.getElementById("filterActive") as HTMLButtonElement
const filterCompleted = document.getElementById("filterCompleted") as HTMLButtonElement
const clearCompletedBtn = document.getElementById("clearCompletedBtn") as HTMLButtonElement

// 関数
function addTodoToList(text: string): Todo {
  // 新しいTodoを作成する
  const newTodo: Todo = {
    id: nextId++,
    text,
    completed: false,
    createdAt: new Date().toISOString()
  }

  // Todo をローカルの状態に追加
  todos.push(newTodo)
  return newTodo
}

function validateTodoText(text: string): boolean {
  // もしも空文字であれば、処理を終了させる（内容のないTodoを追加する必要がないから）
  if (text === "") {
    showError("Todoを入力してください")
    return false
  }

  // 文字数チェック
  if (text.length > 100) {
    showError("100文字以内で入力してください")
    return false
  }

  // 重複チェック
  if (isDuplicate(text)) {
    showError("同じTodoが既に存在します")
    return false
  }

  return true
}

function isDuplicate(text: string): boolean {
  return todos.some(todo => todo.text.toLowerCase() === text.toLowerCase())
}

function showError(message: string): void {
  const errorEl = document.getElementById("error") as HTMLElement
  errorEl.textContent = message
  errorEl.style.display = "block"

  setTimeout(() => {
    errorEl.style.display = "none"
  }, 3000)
}

function handleAddTodo(): void {
  // 入力値を取得
  const text = todoInput.value.trim()
  if (!validateTodoText(text)) return

  addTodoToList(text)
  // ローカルの状態を localStorage（永続層）に保存
  saveTodos()
  // 入力欄をリセット
  todoInput.value = ""
  // 再描画
  render()
}

function saveTodos(): void {
  save("todos", todos)
}

addBtn.addEventListener("click", handleAddTodo)
todoInput.addEventListener("keypress", (e: KeyboardEvent) => {
  if (e.key === "Enter") {
    handleAddTodo()
  }
})

function clearList(): void {
  // Todoリストをクリア
  todoList.innerHTML = ""
}

function showEmptyMessage(): void {
    const emptyLi = document.createElement("li")
    emptyLi.className = "empty-message"
    emptyLi.textContent = getEmptyMessageText()
    todoList.appendChild(emptyLi)
}

function getEmptyMessageText(): string {
  switch (currentFilter) {
    case "all":
      return "Todoがありません"
    case "active":
      return "未完了のTodoがありません"
    case "completed":
      return "完了済みのTodoがありません"
  }
}

function createCheckbox(todo: Todo): HTMLInputElement {
  const checkbox = document.createElement("input")
  checkbox.type = "checkbox"
  checkbox.checked = todo.completed
  checkbox.dataset.id = String(todo.id)
  return checkbox
}

function createTextSpan(todo: Todo): HTMLSpanElement {
  const span = document.createElement("span")
  span.textContent = todo.text
  return span
}

function createDeleteButton(todo: Todo): HTMLButtonElement {
  const deleteBtn = document.createElement("button")
  deleteBtn.textContent = "削除"
  deleteBtn.className = "delete-btn"
  deleteBtn.dataset.id = String(todo.id)
  return deleteBtn
}

function renderTodoItem(todo: Todo): void {
  // li 要素を作成（最終的に todoList に追加したいもの）
  const li = document.createElement("li")
  li.className = "todo-item"
  // もしも、既に Todo が完了済であれば、 "completed" クラスを追加する
  if (todo.completed) {
    li.classList.add("completed")
  }

  // TodoList に追加するアイテム要素を構成する - チェックボックス
  const checkbox = createCheckbox(todo)
  // TodoList に追加するアイテム要素を構成する - テキスト
  const span = createTextSpan(todo)
  // TodoList に追加するアイテム要素を構成する - 削除ボタン
  const deleteBtn = createDeleteButton(todo)

  // li 要素に、作成したチェックボックス、テキスト、削除ボタンを追加してから、todoList に追加する
  li.appendChild(checkbox)
  li.appendChild(span)
  li.appendChild(deleteBtn)

  todoList.appendChild(li)
}

function render(): void {
  clearList()
  const displayTodos = getFilteredTodos()

  if (displayTodos.length === 0) {
    showEmptyMessage()
    // 「残り: x件」の表示を更新する
    updateRemaining()

    return
  }

  // 各Todoを表示
  displayTodos.forEach(renderTodoItem)
  updateRemaining()
}

/**
 * 残りの未完了Todo件数を更新する
 */
function updateRemaining(): void {
  const remaining = todos.filter(t => !t.completed).length
  remainingEl.textContent = `残り: ${remaining}件`
}

/**
 * 完了状態を切り替える
 */
function toggleTodo(id: number): void {
  const todo = todos.find(t => t.id === id)
  if (todo) {
    todo.completed = !todo.completed
    saveTodos()
    render()
  }
}

/**
 * 指定したTodoを削除する
 */
function deleteTodo(id: number): void {
  // 本当に削除しますか？という確認処理を入れたい
  const todo = todos.find(t => t.id === id)
  if (!todo) return

  const confirmed = confirm(`「${todo.text}」を削除しますか？`)
  if (!confirmed) return

  todos = todos.filter(t => t.id !== id)
  save("todos", todos)
  render()
}

todoList.addEventListener("click", (event: MouseEvent) => {
  const target = event.target as HTMLElement

  // チェックボックスに対するイベント処理
  if (
    target.tagName === "INPUT" &&
    target.getAttribute("type") === "checkbox"
  ) {
    const id = Number((target as HTMLInputElement).dataset.id)
    toggleTodo(id)

    return
  }

  // 削除ボタンに対するイベント処理
  if (target.classList.contains("delete-btn")) {
    const id = Number(target.dataset.id)
    deleteTodo(id)
  }
})

/**
 * Todoリストの絞り込み
 */
function getFilteredTodos(): Todo[] {
  switch (currentFilter) {
    case "all": return todos
    case "active": return todos.filter(t => !t.completed)
    case "completed": return todos.filter(t => t.completed)
  }
}

function setFilter(filter: FilterType): void {
  currentFilter = filter

  // ボタンのアクティブ状態を更新
  // 各フィルターボタンのアクティブ状態をリセット
  filterAll.classList.remove("active")
  filterActive.classList.remove("active")
  filterCompleted.classList.remove("active")

  // 選択されたフィルターボタンに active を追加
  if (filter === "all") filterAll.classList.add("active")
  if (filter === "active") filterActive.classList.add("active")
  if (filter === "completed") filterCompleted.classList.add("active")

  render()
}

filterAll.addEventListener("click", () => setFilter("all"))
filterActive.addEventListener("click", () => setFilter("active"))
filterCompleted.addEventListener("click", () => setFilter("completed"))

function clearCompleted(): void {
  const completedCount = todos.filter(t => t.completed).length
  if (completedCount === 0) {
    showError("削除する完了済みTodoがありません")
    return
  }

  // 一括削除確認
  const confirmed = confirm(`${completedCount}件の完了済みTodoを削除しますか？`)
  if (!confirmed) return

  todos = todos.filter(t => !t.completed)
  save("todos", todos)
  render()
}

clearCompletedBtn.addEventListener("click", clearCompleted)

function init(): void {
  const saved = load<Todo[]>("todos")

  if (saved !== null) {
    todos = saved

    if (todos.length > 0) {
      nextId = Math.max(...todos.map(t => t.id)) + 1
    }
  }

  render()
}

init()