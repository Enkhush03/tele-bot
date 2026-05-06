const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Bot is running...');
});

app.listen(PORT, () => {
    console.log(`Web server is running on port ${PORT}`);
});
const TelegramBot = require('node-telegram-bot-api');
const cron = require('node-cron');
const fs = require('fs');

// 1. BotFather-аас авсан токеноо энд бичнэ
const token = '8597288227:AAF-ciC4N0nuZL4Mzj-E8psbfVmPKhy0XUc';
const bot = new TelegramBot(token, { polling: true });

// 2. Өөрсдийнхөө Telegram Chat ID-г энд оруулна
// Эхлээд бот руугаа /start гэж бичээд консолоос эсвэл ботоос ID-гаа хараарай
const MY_ID = 1493750194; // Өөрийн ID
const FRIEND_ID = 987654321; // Найзынхаа ID
const allowedUsers = [MY_ID, FRIEND_ID];

// Оноо хадгалах файл
const dataFile = 'data.json';

// Өгөгдөл унших функц
function loadData() {
    if (!fs.existsSync(dataFile)) {
        return { 
            [MY_ID]: { score: 0 }, 
            [FRIEND_ID]: { score: 0 } 
        };
    }
    return JSON.parse(fs.readFileSync(dataFile));
}

// Өгөгдөл хадгалах функц
function saveData(data) {
    fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// 3. Өдөр бүр оройн 20:00 цагт ажиллах тохиргоо (Улаанбаатарын цагаар)
cron.schedule('0 20 * * *', () => {
    const options = {
        reply_markup: {
            inline_keyboard: [
                [{ text: 'Идээгүй тэссэн 💪', callback_data: 'success' }],
                [{ text: 'Тэсэлгүй идчихлээ 😭', callback_data: 'fail' }]
            ]
        }
    };

    allowedUsers.forEach(chatId => {
        bot.sendMessage(chatId, 'Оройн мэнд! Өнөөдөр орой юм идсэн үү? 👀', options);
    });
}, {
    timezone: "Asia/Ulaanbaatar"
});

// 4. Товчлуур дарах үед ажиллах логик
bot.on('callback_query', (query) => {
    const chatId = query.message.chat.id;
    const data = query.data;
    let db = loadData();

    // Гадны хүн бот ашиглахаас сэргийлэх
    if (!allowedUsers.includes(chatId)) return;

    let friendId = chatId === MY_ID ? FRIEND_ID : MY_ID;

    if (data === 'success') {
        db[chatId].score += 1;
        bot.sendMessage(chatId, `Сайн байна! Тасралтгүй тэссэн өдөр: ${db[chatId].score} 🌟`);
        bot.sendMessage(friendId, `Мэдээлэл: Найз чинь өнөөдөр амжилттай тэслээ! 💪`);
    } else if (data === 'fail') {
        db[chatId].score = 0; // Стрийк устгах (Оноо тэг зогсолт хийнэ)
        bot.sendMessage(chatId, 'Өө хөөрхий. Маргааш дахиад хичээгээрэй! Оноо 0 боллоо. 📉');
        bot.sendMessage(friendId, `🚨 АНХААР! Найз чинь өнөөдөр дүрэм зөрчиж оройн хоол идлээ! Торгуулиа нэхээрэй ☕🍰`);
    }

    saveData(db);
    // Товчлуурын loading (цаг эргэх) төлөвийг арилгах
    bot.answerCallbackQuery(query.id);
});

// ID-гаа мэдэж авах комманд
bot.onText(/\/start/, (msg) => {
    const chatId = msg.chat.id;
    bot.sendMessage(chatId, `Сайн уу! Чиний Chat ID: ${chatId}. Үүнийг кодондоо оруулаарай.`);
});
// Тест хийж үзэх комманд
bot.onText(/\/test/, (msg) => {
    const chatId = msg.chat.id;
    if (!allowedUsers.includes(chatId)) return; // Зөвхөн та хоёрт ажиллана

    const options = {
        reply_markup: {
            inline_keyboard: [
                [{ text: 'Идээгүй тэссэн 💪', callback_data: 'success' }],
                [{ text: 'Тэсэлгүй идчихлээ 😭', callback_data: 'fail' }]
            ]
        }
    };
    bot.sendMessage(chatId, 'Оройн мэнд! Өнөөдөр орой юм идсэн үү? 👀 (ТЕСТ)', options);
});

console.log('Бот амжилттай ажиллаж эхэллээ...');