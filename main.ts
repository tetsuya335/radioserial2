let isSwitchPressed = false
let lastTriggerTime = 0
const COOLDOWN_MS = 1000 // 一度送信してから1秒間は再送信を完全にブロック

// 共通トリガー送信関数（P0・Aボタン・無線すべてここを通す）
function sendTrigger() {
    let now = input.runningTime()
    // 前回の送信から1秒以内なら無視（2重登録の根本防止）
    if (now - lastTriggerTime < COOLDOWN_MS) {
        return
    }
    lastTriggerTime = now

    serial.writeLine("TOGGLE")
    control.inBackground(function () {
        basic.showIcon(IconNames.SmallDiamond)
        basic.pause(150)
        basic.clearScreen()
    })
}

// 本体のAボタンでも同じトリガーを送信
input.onButtonPressed(Button.A, function () {
    sendTrigger()
})

// 無線を受信したときの処理（機能維持＋連続受信ガード）
radio.onReceivedString(function (receivedString) {
    let text = receivedString.trim()
    if (text == "TOGGLE") {
        // TOGGLEの場合は共通の1秒クールダウンを通す
        sendTrigger()
    } else {
        // START / STOP など別の文字列が来た場合も1秒ガード
        let now = input.runningTime()
        if (now - lastTriggerTime < COOLDOWN_MS) {
            return
        }
        lastTriggerTime = now
        serial.writeLine(text)
        control.inBackground(function () {
            basic.showIcon(IconNames.Heart)
            basic.pause(200)
            basic.clearScreen()
        })
    }
})

// 初期設定
pins.setPull(DigitalPin.P0, PinPullMode.PullUp)
radio.setGroup(1)
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)
basic.clearScreen()

// P0の物理スイッチ監視（踏んだ瞬間だけ1回送信・離すまでロック）
basic.forever(function () {
    if (pins.digitalReadPin(DigitalPin.P0) == 0) {
        if (!isSwitchPressed) {
            isSwitchPressed = true
            sendTrigger()
            // 踏み込み時の接点バウンド吸収を 80ms → 200ms に延長
            basic.pause(200)
        }
    } else {
        if (isSwitchPressed) {
            // 離す瞬間の接点バウンド吸収も 200ms に延長
            basic.pause(200)
            isSwitchPressed = false
        }
    }
    basic.pause(10)
})

// 既存のコードの末尾に以下を追加してください
loops.everyInterval(5000, function () {
    serial.writeLine("PING")
})