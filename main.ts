// 起動時はUSBシリアルを115200bpsに設定し、初期アイコン「■」を表示
serial.redirectToUSB()
serial.setBaudRate(BaudRate.BaudRate115200)

function showPlayIcon() {
    basic.showLeds(`
        . # . . .
        . # # . .
        . # # # .
        . # # . .
        . # . . .
        `)
}

function showStopIcon() {
    basic.showLeds(`
        . . . . .
        . # # # .
        . # # # .
        . # # # .
        . . . . .
        `)
}

showStopIcon()

// ボタン操作 → PC（PWA）へコマンド送信
input.onButtonPressed(Button.AB, function () {
    serial.writeLine("TOGGLE")
})
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    serial.writeLine("TOGGLE")
})
input.onButtonPressed(Button.A, function () {
    serial.writeLine("PREV")
})
input.onButtonPressed(Button.B, function () {
    serial.writeLine("NEXT")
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