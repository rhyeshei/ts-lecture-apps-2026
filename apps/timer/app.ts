// 第19週：タイマー/ストップウォッチアプリ - 設計と基本実装（開始コード）
// ここから一緒に実装していきます

// 型
type Mode = "stopwatch" | "timer";

interface Lap{
    id: number;
    time: number;
    lapTime: number;
}

//グローバル変数
let isRunning: boolean = false;
let elapsedTime: number = 0;
let intervalId: number | null = null;
let timerDuration: number = 0;
let remainingTime:number = 0;
let mode: Mode = "stopwatch";
let laps:Lap[] = [];
let lapCounter: number = 1;

// DOM要素
const displayEl = document.getElementById("display") as HTMLDivElement;
const startBtn = document.getElementById("startBtn") as HTMLButtonElement;
const stopBtn = document.getElementById("stopBtn") as HTMLButtonElement;
const resetBtn = document.getElementById("resetBtn") as HTMLButtonElement;
const stopwatchModeBtn = document.getElementById("stopwatchMode") as HTMLButtonElement;
const timerModeBtn = document.getElementById("timerMode") as HTMLButtonElement;
const minutesInput = document.getElementById("minutes") as HTMLInputElement;
const secondsInput = document.getElementById("seconds") as HTMLInputElement;
const setTimerBtn = document.getElementById("setTimerBtn") as HTMLButtonElement;
const lapBtn = document.getElementById("lapBtn") as HTMLButtonElement;
const lapList = document.getElementById("lapList") as HTMLUListElement;


// 関数

// 時間フォーマット関数
function formatTime(seconds: number):string{
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return [hours, minutes, secs]
    .map(n => String(n).padStart(2, "0"))
    .join(":");
}

// 表示更新関数
function updateDisplay():void{
    const time = mode === "stopwatch" ? elapsedTime : remainingTime;
    displayEl.textContent = formatTime(time);

    // 残り10秒以下で警告
    if(mode === "timer" && remainingTime <= 10 && remainingTime > 0){
        displayEl.classList.add("warning");
    } else{
        displayEl.classList.remove("warning");
    }
}

// 状態によるボタンの使用可否制御
function updateButtons():void{
    if(isRunning){
        startBtn.disabled = true;
        stopBtn.disabled = false;
        resetBtn.disabled = true;
        lapBtn.disabled = false;
        setTimerBtn.disabled = true;
    } else {
        startBtn.disabled = false;
        stopBtn.disabled = true;
        resetBtn.disabled = (mode === "stopwatch" ? elapsedTime ===0:remainingTime === 0);
        lapBtn.disabled = true;
        setTimerBtn.disabled = false;
    }
}

// モード切替機能
function swichMode(newMode: Mode):void{
    if(isRunning){
        alert("停止してからモードを切り替えてください。");
        return;
    }

    mode = newMode;
    reset();
    updateUI();
}

function updateUI():void{
    if(mode === "stopwatch"){
        document.getElementById("timerSettings")!.style.display = "none";
        document.getElementById("laps")!.style.display = "block";
        stopwatchModeBtn.classList.add("active");
        timerModeBtn.classList.remove("active");
    }else{
        document.getElementById("timerSettings")!.style.display = "block";
        document.getElementById("laps")!.style.display = "none";
        stopwatchModeBtn.classList.remove("active");
        timerModeBtn.classList.add("active");
    }

    updateDisplay();
    updateButtons();

}

// スタート機能関数
function start():void{
    // console.log("start called, isRunnig：", isRunning);

    // 動いているか判定
    if(isRunning) return;

    isRunning = true;
    
    // console.log("timer started");

    intervalId = setInterval(() => {
        if(mode === "stopwatch"){
            elapsedTime++;
        } else{
            remainingTime--;

            if(remainingTime <= 0){
                stop();
                remainingTime = 0;
                playAlarm();
            }
        }
        updateDisplay();
    }, 1000);
    updateButtons();
}

// ストップ機能関数
function stop(): void{
    // console.log("stop called, isRunnig", isRunning);

    // 動いているか判定
    if(!isRunning) return;

    isRunning = false;

    if(intervalId !== null){
        clearInterval(intervalId);
        intervalId = null;
        console.log("timer stopped");
    }
    updateButtons();
}

// リセット機能関数
function reset():void{
    // console.log("reset called")

    stop();

    if(mode === "stopwatch"){
        elapsedTime = 0;
        laps = [];
        lapCounter = 1;
        renderLaps();
        savelaps();
    } else {
        remainingTime = timerDuration;
    }

    updateDisplay();
    updateButtons();
}

// アラーム機能
function playAlarm():void{
    alert("時間です");
}

// タイマー機能
function setTimer():void{
    const minutes = parseInt(minutesInput.value);
    const seconds = parseInt(secondsInput.value);


    if(isNaN(minutes) || isNaN(seconds)) {
        alert("数値を入力してください。");
        return;
    }

    if(minutes < 0 || seconds < 0){
        alert("正の数を入力しチェください")
        return;
    }

    if(minutes === 0 && seconds === 0){
        alert("0より大きい時間を設定してください")
        return;
    }

    timerDuration = minutes * 60 + seconds;
    remainingTime = timerDuration;
    updateDisplay();
}

function recordLap(): void{
    if(!isRunning || mode !== "stopwatch") return;

    const lapTime = laps.length === 0
        ? elapsedTime
        : elapsedTime - laps[laps.length -1].time;
    
    const lap:Lap = {
        id: lapCounter++,
        time: elapsedTime,
        lapTime: lapTime
    };

    laps.push(lap);
    savelaps();
renderLaps();
}

function renderLaps(): void{
    lapList.innerHTML = "";

    if(laps.length === 0){
        const li = document.createElement("li");
        li.textContent = "ラップライムなし";
        li.className = "empty";
        lapList.appendChild(li);
        return;
    }

    laps.forEach(lap => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span class="lap-id">Lap ${lap.id}</span>
            <span class="lap-time">${formatTime(lap.lapTime)}</span>
            <span class="total-time">(合計：${formatTime(lap.time)})</span>
        `;
        lapList.appendChild(li);
    })
}

function savelaps(): void{
    localStorage.setItem("laps", JSON.stringify(laps));
}

function loadLaps(): void{
    const saved = localStorage.getItem("laps");
    if(saved){
        laps = JSON.parse(saved);
        if(laps.length > 0){
            lapCounter = Math.max(...laps.map(l => l.id)) + 1;
        }
    }
    renderLaps();
}





// イベント登録
startBtn.addEventListener("click", start);
stopBtn.addEventListener("click", stop);
resetBtn.addEventListener("click", reset);
stopwatchModeBtn.addEventListener("click", () => swichMode("stopwatch"));
timerModeBtn.addEventListener("click", () => swichMode("timer"));
setTimerBtn.addEventListener("click", setTimer);
lapBtn.addEventListener("click", recordLap);



loadLaps();
updateUI();


// // 動作確認
// console.log(formatTime(0));
// console.log(formatTime(65));
// console.log(formatTime(3661));