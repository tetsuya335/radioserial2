// 起動時の初期設定（USBシリアル115200bps・無線グループ1・P0プルアップ）
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)
radio.setGroup(1)
pins.setPull(DigitalPin.P0, PinPullMode.PullUp)

let isSwitchPressed = false

// 再生アイコン（▶）を表示
function showPlayIcon() {
    basic.showLeds(`
        . # . . .
        . # # . .
        . # # # .
        . # # . .
        . # . . .
        `)
}

// 停止アイコン（■）を表示
function showStopIcon() {
    basic.showLeds(`
        . . . . .
        . # # # .
        . # # # .
        . # # # .
        . . . . .
        `)
}

// TOGGLE送信とLEDフィードバック
function sendTrigger() {
    serial.writeLine("TOGGLE")
    control.inBackground(function () {
        basic.showIcon(IconNames.SmallDiamond)
        basic.pause(150)
        basic.clearScreen()
    })
}

// 起動時は初期アイコン「■」を表示
showStopIcon()

// ボタン操作 → PC（PWA）へコマンド送信
input.onButtonPressed(Button.A, function () {
    serial.writeLine("PREV")
})

input.onButtonPressed(Button.B, function () {
    serial.writeLine("NEXT")
})

input.onButtonPressed(Button.AB, function () {
    sendTrigger()
})

input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    sendTrigger()
})

// 無線を受信したときの処理
radio.onReceivedString(function (receivedString) {
    serial.writeLine(receivedString)
    control.inBackground(function () {
        basic.showIcon(IconNames.Heart)
        basic.pause(200)
        basic.clearScreen()
    })
})

// PC（PWA）からの状態通知を受信 → LEDアイコンを切り替え
serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    let cmd = serial.readUntil(serial.delimiters(Delimiters.NewLine)).trim()
    if (cmd == "PLAY") {
        showPlayIcon()
    } else if (cmd == "STOP") {
        showStopIcon()
    }
})

// P0の物理スイッチ監視（踏んだ瞬間だけ1回送信・離すまでロック）
basic.forever(function () {
    if (pins.digitalReadPin(DigitalPin.P0) == 0) {
        if (!(isSwitchPressed)) {
            isSwitchPressed = true
            sendTrigger()
            // 踏み込み時の接点バウンド吸収
            basic.pause(80)
        }
    } else {
        if (isSwitchPressed) {
            // 離す瞬間の接点バウンド吸収
            basic.pause(80)
            isSwitchPressed = false
        }
    }
    // 監視間隔を5msに高速化
    basic.pause(5)
})