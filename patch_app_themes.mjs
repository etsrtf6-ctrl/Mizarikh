import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf8');

const newOptions = `                <option value="dark" className="bg-bg-panel text-parchment">كوني غامق</option>
                <option value="midnight" className="bg-bg-panel text-parchment">ليلي أسود</option>
                <option value="ocean" className="bg-bg-panel text-parchment">أعماق المحيط</option>
                <option value="emerald" className="bg-bg-panel text-parchment">زمردي أصيل</option>
                <option value="desert" className="bg-bg-panel text-parchment">صحراوي دافئ</option>
                <option value="light" className="bg-bg-panel text-parchment">مخطوطة فاتح</option>
                <option value="sand" className="bg-bg-panel text-parchment">نهاري ساطع</option>`;

code = code.replace(/<option value="dark".*?<\/option>\s*<option value="light".*?<\/option>\s*<option value="desert".*?<\/option>\s*<option value="emerald".*?<\/option>/, newOptions);

fs.writeFileSync('src/App.tsx', code);
console.log("Patched App.tsx theme selector");
