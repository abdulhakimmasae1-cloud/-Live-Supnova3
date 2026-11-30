# SUPNOVA LiveRoom

ต้นแบบระบบจองห้อง Live สำหรับทีม SUPNOVA

## ไฟล์ในโปรเจกต์

```
index.html                 โครงหน้าเว็บ HTML
styles.css                 รูปแบบและสีของหน้าเว็บ
app.js                     การทำงานของปฏิทิน การจอง Login และ Dashboard
Banner/                    ภาพ Banner สำหรับไลฟ์
Font/                      ฟอนต์ FC Iconic
Ci/                         ไฟล์ CI และ Brand Guideline
```

## เปิดใช้งานเพื่อดูต้นแบบ

เปิด `index.html` ในเว็บเบราว์เซอร์ หรือใช้ Live Server ใน editor ที่รองรับ

## นำขึ้น Git

สร้าง repository เปล่าบน GitHub แล้วเปิด Terminal ในโฟลเดอร์นี้ จากนั้นรัน (แทน USERNAME และ REPOSITORY ด้วยค่าของ repo ที่สร้าง):

```sh
git init
git add index.html styles.css app.js README.md .gitignore Banner Ci Font
git commit -m "Add SUPNOVA LiveRoom prototype"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

ถ้ายังไม่ต้องการให้คนทั่วไปเห็นโค้ด ให้ตั้ง repository เป็น Private

## ข้อจำกัดของรุ่นนี้

- ระบบเป็นเว็บต้นแบบแบบ static และเก็บบัญชี/รายการจองไว้ในเบราว์เซอร์ของแต่ละเครื่อง ข้อมูลจึงยังไม่แชร์หรือซิงก์กัน
- การนำขึ้น Static Hosting ช่วยให้เปิดเว็บผ่านลิงก์ได้ แต่ไม่ได้ทำให้ข้อมูลการจองเป็นข้อมูลกลาง
- ยังไม่มีการส่งอีเมลยืนยันจริง
- หากต้องการใช้งานร่วมกันจริง ต้องต่อฐานข้อมูลและระบบยืนยันตัวตนฝั่งเซิร์ฟเวอร์ เช่น Google Apps Script และ Google Sheets/Drive
