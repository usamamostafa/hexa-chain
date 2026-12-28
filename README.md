# Hexa Chain — سلسلة السداسيات ⬡

لعبة ألغاز سداسية خفيفة ومبتكرة مبنية بـ **HTML5 Canvas + Vanilla CSS/JS + Capacitor**، جاهزة للتغليف والنشر على **Google Play (Android)** و **App Store (iOS)** مع تكامل كامل لـ **Google AdMob**.

---

## 1. مميزات اللعبة (Gameplay & Retention)
- **ربط سداسي تصاعدي (Ascending Hex Chains):** اسحب بإصبع واحد لربط خليتين متشابهتين أو أكثر، ثم يمكنك التصاعد للمضاعف التالي في نفس المسار (`2 → 2 → 4 → 8 → 16`).
- **تحدي الخلايا المتجمدة (Frost Tiles):** تظهر خلايا متجمدة تحتاج دمجاً مجاوراً لفكها مقابل `+5` عملات إضافية.
- **ترقية تلقائية للمستويات:** عند الوصول لأرقام قياسية (`256`, `512`, `1024`...) يتم تنظيف أصغر فئة تلقائياً لإبقاء اللوحة ممتعة بلا نهاية.
- **مؤثرات صوتية مدمجة بدون ملفات (Web Audio API) + اهتزاز (Capacitor Haptics):** حجم تطبيق صغير جداً (أقل من 15 MB).
- **دعم ثنائي اللغة (عربي RTL / إنجليزي LTR)** وحفظ تلقائي للتقدم في `localStorage`.

---

## 2. استراتيجية الربح الإعلاني (AdMob Monetization)
تم تصميم الإعلانات في ملف [`www/ads.js`](./www/ads.js) لتحقيق أعلى **eCPM** بدون إزعاج اللاعب:
1. **Rewarded Video (الأعلى عائداً — ~$12–$22 eCPM في الأسواق القوية):**
   - **استمرار بعد الخسارة (Revive):** يخلط اللوحة ويمسح أصغر الخلايا عند انتهاء الحركات.
   - **تراجع / مطرقة / خلط مجاني:** تتحول أزرار المساعدات تلقائياً إلى `🎬 إعلان` عندما تنفد عملات اللاعب.
   - **عملات مجانية (+60 عملة):** زر اختياري مباشر.
2. **Adaptive Banner:** شريط سفلي ذكي معزول تماماً عن منطقة اللمس لتجنب النقرات الخاطئة (التي تعرّض حساب AdMob للإغلاق).
3. **Interstitial (إعلان بيني معتدل):** لا يظهر في أول جولتين، وبحد أقصى إعلان واحد كل **3 دقائق** عند بدء جولة جديدة.

---

## 3. خطوات التحويل لتطبيق Android و iOS

### المتطلبات على جهازك:
- Node.js 20+
- **لأندرويد:** Android Studio
- **لآيفون:** جهاز Mac مع Xcode + حساب Apple Developer

### الخطوة 1: تثبيت الحزم وإضافة المنصات
```bash
npm install
npx cap add android
npx cap add ios
npx cap sync
```

### الخطوة 2: ربط حساب Google AdMob
1. أنشئ تطبيقين في [admob.google.com](https://admob.google.com) (واحد لـ Android وواحد لـ iOS).
2. أنشئ 3 وحدات إعلانية لكل منصة: `Banner` و `Interstitial` و `Rewarded`.
3. افتح [`www/ads.js`](./www/ads.js):
   - ضع معرفاتك الحقيقية داخل `PRODUCTION_IDS`.
   - غيّر `IS_TESTING` إلى `false` **فقط** قبل الرفع النهائي للمتجر.
4. أضف **AdMob App ID**:
   - **Android:** في `android/app/src/main/AndroidManifest.xml` داخل `<application>`:
     ```xml
     <meta-data
         android:name="com.google.android.gms.ads.APPLICATION_ID"
         android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY"/>
     ```
   - **iOS:** في `ios/App/App/Info.plist`:
     ```xml
     <key>GADApplicationIdentifier</key>
     <string>ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY</string>
     <key>NSUserTrackingUsageDescription</key>
     <string>تُستخدم هذه الصلاحية لعرض إعلانات ملائمة لدعم استمرار اللعبة مجاناً.</string>
     ```
5. نفّذ المزامنة بعد أي تعديل:
   ```bash
   npx cap sync
   ```

### الخطوة 3: استخراج ملفات المتجر
- **Google Play:** شغّل `npm run android:open` ← من Android Studio اختر **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)** ← ارفعه على Google Play Console.
- **App Store:** شغّل `npm run ios:open` ← من Xcode اختر **Product → Archive → Distribute App** ← ارفعه على App Store Connect.

---

## 4. قائمة مراجعة مهمة قبل النشر (Store Compliance Checklist)
- [ ] إنشاء صفحة **سياسة خصوصية (Privacy Policy)** تذكر استخدام Google AdMob ووضع رابطها في Google Play Console و App Store Connect.
- [ ] تفعيل **App-ads.txt** على موقعك أو صفحة المطور لرفع عائد الإعلانات بنسبة 15–30%.
- [ ] تعبئة نموذج **Data Safety** في Google Play و **App Privacy** في App Store (بيانات الإعلانات و Device ID).
- [ ] تجهيز أيقونة التطبيق (`1024×1024`) و 5 لقطات شاشة (Screenshots) جذابة بالعربية والإنجليزية.
- [ ] اختبار الإعلانات على هاتف حقيقي بـ `IS_TESTING = true` أولاً — **لا تضغط أبداً على إعلاناتك الحقيقية**.
