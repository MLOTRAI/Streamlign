**العربية في الأسفل**

# Helping Streamlign

You do not need to write code to help.

- **Something is wrong, or you have an idea:** [open an issue](https://github.com/MLOTRAI/Streamlign/issues/new/choose), in English or Arabic. Hide anything private in your pictures. Reports from real phones and TVs help the most, because the Android app was only tested on an emulator.
- **A translation reads badly:** correct it in `ui/strings.js` or `ui/locales/`, then run `npm run check`. It makes sure every text exists in all 15 languages.

## Changing the code

1. For anything larger than a small fix, open an issue first, so that nobody works for nothing.
2. Build it as described in [Build it yourself](README.md#help-and-build). To try a change on Windows, `npm start` is enough after the first build.
3. Keep one subject in one pull request, and say how you tried it.

Good to know:

- `electron/kick.js`, `electron/kick-sync.js` and most `ui/kick-*.js` files are used by Windows **and** by Android. A new `ui/kick-*.js` file that Android needs must also be added to the list in `scripts/make-tv.py`.
- A new text goes through `T('…')` or `t('…')` and needs all 15 languages.
- Streamlign has no server and collects nothing. Changes that send something about the user elsewhere will not be accepted.
- The web page of the project is written by `python scripts/make-site.py`; change the texts there, not in `docs/index.html`.

Your contribution is published under the same licence, [AGPL-3.0](LICENSE).

---

# المساهمة في Streamlign

لا تحتاج إلى كتابة الكود كي تساعد.

- **وجدت مشكلة أو عندك فكرة:** [افتح بلاغًا](https://github.com/MLOTRAI/Streamlign/issues/new/choose) بالعربية أو الإنجليزية، وأخفِ أي شيء خاص في الصور. أكثر ما يفيدنا تجربتك على هاتف أو تلفاز حقيقي، لأن تطبيق أندرويد جُرّب على محاكٍ فقط.
- **ترجمة غير جيدة:** صحّحها في `ui/strings.js` أو `ui/locales/`، ثم شغّل `npm run check` للتأكد من وجود كل نص باللغات الـ15.

## تعديل الكود

1. إن كان التعديل أكبر من إصلاح صغير، فافتح بلاغًا أولًا حتى لا يضيع جهدك.
2. ابنِ البرنامج كما في [صفحة المشروع](docs/README.ar.md). ولتجربة تعديل على ويندوز يكفي `npm start` بعد البناء الأول.
3. اجعل كل طلب دمج لموضوع واحد، واذكر كيف جرّبته.

لا يملك Streamlign خادمًا ولا يجمع شيئًا، ولن تُقبل تعديلات ترسل معلومات عن المستخدم إلى أي مكان. تُنشر مساهمتك بالرخصة نفسها، [AGPL-3.0](LICENSE).
