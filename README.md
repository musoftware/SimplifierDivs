# 🧹 HTML Simplifier (VS Code & Antigravity IDE Extension)

> **إضافة متطورة لـ VS Code و Antigravity IDE لتنظيف وتبسيط ملفات الـ HTML من العناصر المتكررة بضغطة زر واحدة!**
> Clean, simplify, and dedup repetitive HTML components (product cards, list items, table rows) for lightning-fast dev preview and mockup cleanup.

---

## ✨ المميزات الرئيسية (Key Features)

- ⚡ **كشف التكرار الذكي (Smart Sibling Deduplication)**: يتعرف تلقائياً على العناصر الأشقاء المتطابقة في التاج والكلاسات داخل أي حاوية ويمسح أو يعلق المكرر مع الإبقاء على أول عنصر.
- 🎯 **3 أنماط مطابقة (Matching Modes)**:
  - `class+tag` *(الافتراضي والموصى به)*: يطابق بناءً على اسم التاج والـ CSS Classes حتى لو كان المحتوى الداخلي مختلفاً.
  - `tagOnly`: يطابق بناءً على اسم التاج فقط (مقارنة أي `<div>` بـ `<div>` آخر شقيق له).
  - `strict`: يطابق فقط العناصر المتطابقة كلياً في التاج وجميع الخصائص (Attributes).
- 🛠️ **خيارات المعالجة (Actions)**:
  - **Remove Duplicates**: مسح المكرر فوراً وترك عنصر واحد نظيف.
  - **Comment Out**: تحويل العناصر المكررة إلى تعليقات HTML `<!-- ... -->`.
  - **Summary Comment**: استبدال العناصر المكررة بتعليق ملخص مثل `<!-- ⚡ 3 duplicate elements hidden (.product-card) -->`.
- ✂️ **دعم التحديد الجزئي (Selection Support)**:
  - إذا حددت جزءاً من الكود، يتم تطبيق التبسيط على الجزء المحدد فقط.
  - إذا لم تحدد، يتم تطبيق التبسيط على الملف بالكامل.
- 🖱️ **قائمة كليك يمين سريعة (Right-Click Context Menu)** في أي ملف HTML.

---

## 🚀 التثبيت السريع على Antigravity IDE و VS Code

### 1. تثبيت حزمة الـ VSIX الجاهزة:

#### في Antigravity IDE:
```bash
antigravity-ide --install-extension vs-html-simplifier-1.0.0.vsix
```

#### في VS Code:
```bash
code --install-extension vs-html-simplifier-1.0.0.vsix
```

*(أو من داخل الواجهة: اضغط `Ctrl+Shift+P` واختر `Extensions: Install from VSIX...` ثم اختر الملف `vs-html-simplifier-1.0.0.vsix`)*

---

## 🛠️ البناء والتطوير من السورس (Development & Packaging)

### تشغيل المشروع في وضع التطوير (Debug / F5):
1. تثبيت المكتبات:
   ```bash
   npm install
   ```
2. اضغط **`F5`** في VS Code أو Antigravity IDE لفتح نافذة **Extension Development Host**.

### تجميع وبناء ملف `.vsix`:
```bash
npx @vscode/vsce package
```

### تشغيل الاختبارات (Tests):
```bash
npm test
```

---

## 💡 مثال قبل وبعد (Example)

### قبل التبسيط:
```html
<div class="product-grid">
  <div class="product-card"> <h2>منتج 1</h2> <button>شراء</button> </div>
  <div class="product-card"> <h2>منتج 2</h2> <button>شراء</button> </div>
  <div class="product-card"> <h2>منتج 3</h2> <button>شراء</button> </div>
  <div class="product-card"> <h2>منتج 4</h2> <button>شراء</button> </div>
</div>
```

### بعد التبسيط (Remove Action):
```html
<div class="product-grid">
  <div class="product-card"> <h2>منتج 1</h2> <button>شراء</button> </div>
</div>
```

---

## ⚙️ الإعدادات (Settings)

يمكنك تخصيص سلوك الإضافة عبر `settings.json`:

| الإعداد | النوع | القيمة الافتراضية | الوصف |
| :--- | :---: | :---: | :--- |
| `htmlSimplifier.mode` | `string` | `"class+tag"` | نمط كشف المكرر (`class+tag`, `tagOnly`, `strict`) |
| `htmlSimplifier.action` | `string` | `"remove"` | الإجراء الافتراضي (`remove`, `comment`, `summaryComment`) |
| `htmlSimplifier.keepCount` | `number` | `1` | عدد النسخ المراد الإبقاء عليها من كل عنصر |
| `htmlSimplifier.ignoreTags` | `array` | `["script", "style", ...]` | التاجات المستثناة من التبسيط |

---

## 📄 الترخيص (License)

هذا المشروع مرخص تحت رخصة [MIT License](LICENSE).
