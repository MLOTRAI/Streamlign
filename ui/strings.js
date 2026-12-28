// Texts of the parts added to the original program, in every language it offers.
// The English text is the key. Line n of a language translates line n of the English list; scripts/check-strings.js checks this.
// Used by the desktop pages, the desktop main process and the TV app.

const lines = (s) => s.trim().split('\n');

const EN = lines(`
Watch together
Add two or more channels to see when they were live at the same time. Recordings play straight from Kick.
Shared by people you follow
Watched recently
stopped at {time}
Continue
Remove
Remove {name}
Channel name
Add a channel by name
No Kick channel named {name}
Searching their recordings…
Kick has no saved recordings where they were live at the same time.
Live at the same time
{a} to {b}
now
together for {time}
{m} min
{h} h
{h} h {m} min
Loading…
This stream could not be loaded
Preparing the streams…
Some recordings by {names} are no longer on Kick, so they were skipped
Back
Drag to change the width
Position
1 minute back
1 minute forward
Play
Pause
Volume
Start here
Show the beginning
Hides everything before this moment. You can show it again later.
Go to time
Find by pictures
Add mark
Marks
Match by sound
Compares the sound around this moment and corrects the difference
Adjust by hand
Chat
Quality
Speed
Automatic quality
Download clip
Full screen
All sounds
Grid
One large
One only
Chat under each video
Videos in the middle, chats at the sides
Chat beside each video
Chat position
Chat on the left
Chat on the right
Chat below
All chats merged
All chats side by side
Chat of {name}
Offline, back in {time}
This stream has ended
Real time: {time}
Waiting for the streams to load…
Correcting the sync…
Listening
Matching the sound…
Matched by sound
Matched, but not certain about {names}
No clear shared sound here. The streams follow their real time. Try again where they talk together.
If one stream is late, move it forward. Changes show at once.
Sound
{n} s
Move back
Move forward
Mark {n}
Mark added
No marks yet. Press M while watching to add one.
Mark name
Delete
Time (hours:minutes:seconds)
Go
Write a time such as 1:30, up to {time}
Click a picture to look closer, double-click to go there.
Show everything
From
To
Folder
Not chosen yet
Choose
Download
Cancel
Write a valid start and end, such as 1:30
This needs ffmpeg, which was not found on this device.
{n} files, about {size} GB
Choose a folder first
Downloading…
Finished: {files}
Download a clip of every stream
Close
Listen to {name}
Show or hide the chat of {name}
Search chat
Smaller text
Larger text
Newest messages
Write to:
Merge into one list
Separate
Write in the chat of {name}
All chats
Shared streams
Watch with those who were live at the same time
With {names}
Same time as {names}
{name} and {n} more
Click to watch them together
Add
Same game only
Add another channel, or follow your favourites, to see what they streamed at the same time.
Nobody you follow was live at this time. Add another channel to look there.
Live now
Up to {n} streams can be watched together
Multi-view
More
Find a category
No category found
{n} followers
Follow channels with the heart button, or add one here.
Sign in to Kick first
Not found on Kick
Kick answered with error {n}
This recording is not available. It may be deleted or for subscribers only.
This does not work with Kick yet
{name} subscribed
{n} months
{name} gifted {n} subscriptions
{name} redeemed: {what}
{name} brought {n} viewers here
Connection lost
The message was not sent
Something went wrong
At least two streams must be on air at this moment
Not enough free space on this disk
Broadcaster
Moderator
Founder
Subscriber
Gifted subscriptions
Verified
Bot
Language
Press OK for options
Choose streams to watch together
Type at least 3 letters
Area
Audio only
Back to live
Chat over the video
Chat peaks
Continue from {time}
Continue watching
Fast
Flowing
Flowing comments
From the beginning
Large
List
Medium
Moments when the chat was busiest
Next clip
No clear peaks in this chat
Normal
Off
Opacity
Original
Play / pause
Play one after another
Previous clip
Quality and volume
Reading the chat of the whole recording…
Replay the last seconds
Replay {n} s
Saved: {name}
Saving…
Show
Slow
Small
Smaller file
Text size
This channel does not keep recordings of its streams
This clip could not be played
Top half
Top quarter
Whole picture
{n}× busier
Clearer picture
Balanced
Strong
The graphics card enlarges and sharpens the picture. It helps most when the stream is smaller than the screen.
This device is too slow to improve the picture, so it was turned off
Record
Repeat a part
Watch later
Remove from Watch later
Added to Watch later
Removed from Watch later
Watched
Skip buttons
Skip buttons: {n} s
{n} min
Back {n} s
Forward {n} s
Zoom
Ctrl + wheel to zoom, drag to move
Back to the whole picture
Offer what I missed
Continue from the same moment
Go to the newest moment
After a stutter
Catch up with live gently
On
Starts here
Ends here
Stop repeating
Watch the {n} s you missed
You missed {n} s. Press OK to watch them.
Stop and save
Start recording
Open the folder
Your own channel is recorded without a limit. Of other channels up to 3 minutes are saved, because Kick only allows keeping recordings of your own channel.
OK: larger, arrows: move, Back: done
Playback stops in {n} min
Translate
Translated by MyMemory
Note about {name}
Only you see it. It stays on this device.
Chat options
Stop emote movement
Merge repeated messages
Read messages aloud
Opens in your browser
Add a ready message
Ready messages
Word or name
Search the whole chat
Search before
Search after
Stop
It starts at the present moment. An hour of chat takes about 4 minutes.
Nothing found yet
Searched up to {time}
The translation service has no more room today
Predictions spend channel points, so they are made on the Kick page.
{a} and {b} are live together
Watch both
Open the Kick link you copied?
Open
Tell me when two I follow are live together
When the title of one names the other
Offer to open a Kick link I copied
When you come back to Streamlign after copying it
A button in your browser
Copy this, make it the address of a new bookmark, then press that bookmark on any Kick page.
Copy
Copied
Move follows and settings to or from the TV
Move follows and settings to or from the computer
Nothing is removed on either side.
On the TV open Settings and choose the same entry: it shows a code. Both must be in the same home network.
In Streamlign on the computer open Settings, choose the same entry and type this code. Keep this open until it is done.
Code from the TV
Send to the TV
Bring from the TV
Show the code
Done
{n} channels added
The TV did not answer. Check the code, and that both are on the same network.
The TV is not in a home network
Live alerts
While the app is open
Also when the app is closed
Notices are not allowed for this app. Allow them in the settings of the TV.
Watch
Loudest
Goes by itself to the stream that gets loud
Strongest shared moment
No moment was strong in all the chats at once
Shared moment {i} of {n}
Reading the chats…
Copy a link to this moment
Link copied. In Streamlign it opens all the streams at this moment; elsewhere it opens the recording on Kick.
Save as
One file for each stream
One video, side by side
One video, one above the other
One video for all can be up to {n} minutes long
The video is made on this device, so it can take a few minutes.
One video, upright for phones
Streams
No chat
Drawing the chat…
Making the video…
Choose at least one
Video of the best moments
Length of each moment
Make the video
Total length: {time}
Best moments
Tool for saving videos (ffmpeg)
Joins, cuts and shrinks videos and clips.
Ready
A free tool that Streamlign needs to save and join videos. It comes from GitHub, from the builds that ffmpeg.org points to.
Get ffmpeg ({n} MB)
The download failed. Check the connection and try again.
Phone as a remote control
Scan this with the camera of a phone on the same Wi-Fi, or type the address in its browser.
Send
The TV does not answer. Is Streamlign open on it?
Turn off
Type to search, or paste a Kick link
A friend joined
No room with this code. Ask your friend to start it again.
The room could not be reached. Check the connection.
Copy the link
Everyone in the room sees the same moment. Anyone can play, pause or skip for all.
Join
Leave the room
Link copied. Your friend opens it with Streamlign.
Room code
Rooms work through the free service ntfy.sh. It only passes on encrypted notes about the moment being shown.
Start a room
Too many changes in this room today. Try again later.
Watch with friends
You are in the room {code}
Notices are not allowed for this app. Allow them in the settings of the phone.
The phone is not in a home network
Captions
This stream has no captions
Kick makes the captions by itself from the speech, so they contain mistakes. Arabic speech is not recognised yet.
Take a picture
Louder sound
Volume up to 200%
{name} mentioned you in the chat of {channel}
Notices when someone mentions me
A notice of Windows, when your name is written in the chat while another window is in front
Past streams
Try again
More choices
OK: watch · hold OK: more choices
Recent searches
Clear
Channels, categories and streams
Live together now
Popular categories
Channels
Nobody you follow is live now
Follow channels and they appear here first
General
Playback
Phone and computer
Language of popular streams
Open the channel
Picture and chat
Layout
Find a moment
You missed {n} s. Touch here to watch them.
Left
Hidden
Automatic
Black
Dark
Purple
White
Custom colour
Green
Indigo
Blue
Sky blue
Teal
Emerald
Lime
Amber
Orange
Red
Pink
Silver
Badges
Emoji
Open streams
{n} messages per second
Testing…
Paused for 10 minutes
Ads
Switching
Kick is not giving the chat right now. Trying again soon.
Hide {name}
Hide streams that are offline
Fill the whole screen
The edges of the pictures may be cut
One stream has to stay
{name} is offline at this moment
Message deleted
Banned
Timed out
Show removed messages
Only {name}
Back to all streams
Playback report
Little memory left on this device: only {name} goes on
Playback paused: this device has too little memory left
`);

const PACKS = {
ar: `
المشاهدة المتزامنة
أضف قناتين أو أكثر لترى متى كانوا يبثّون في الوقت نفسه. تُشاهد التسجيلات من Kick مباشرة.
مشتركة بين من تتابعهم
شاهدتها مؤخرًا
وصلت إلى {time}
متابعة
إزالة
إزالة {name}
اسم القناة
أضف قناة بالاسم
لا توجد قناة باسم {name} على Kick
أبحث في تسجيلاتهم…
لا توجد تسجيلات محفوظة على Kick بثّوا فيها في الوقت نفسه.
بثّوا في الوقت نفسه
من {a} إلى {b}
الآن
معًا {time}
{m} دقيقة
{h} س
{h} س و{m} د
جارٍ التحميل…
تعذّر تحميل هذا البث
أجهّز البثوث…
بعض تسجيلات {names} لم تعد متاحة على Kick، فتخطيتها
رجوع
اسحب لتغيير العرض
الموضع
دقيقة للخلف
دقيقة للأمام
تشغيل
إيقاف
مستوى الصوت
ابدأ من هنا
أظهر البداية
يخفي ما قبل هذه اللحظة، ويمكنك إظهاره لاحقًا.
انتقال إلى وقت
بحث بالصور
أضف علامة
العلامات
طابق بالصوت
يقارن الصوت حول هذه اللحظة ويصحح الفارق
ضبط يدوي
الدردشة
الجودة
السرعة
جودة تلقائية
تنزيل مقطع
ملء الشاشة
كل الأصوات
شبكة
واحد كبير
واحد فقط
دردشة تحت كل فيديو
الفيديوهات في الوسط والدردشات على الجانبين
دردشة بجانب كل فيديو
مكان الدردشة
الدردشة يسارًا
الدردشة يمينًا
الدردشة أسفل
كل الدردشات مدمجة
كل الدردشات جنبًا إلى جنب
دردشة {name}
البث متوقف، يعود بعد {time}
انتهى هذا البث
الوقت الحقيقي: {time}
أنتظر تحميل البثوث…
أصحح المزامنة…
تسمعه الآن
أطابق الصوت…
طابقت البثوث بالصوت
تمت المطابقة، لكن لم أتأكد من {names}
لا يوجد هنا صوت مشترك واضح. البثوث مضبوطة على وقتها الحقيقي. حاول عند لحظة يتكلمون فيها معًا.
إن كان أحد البثوث متأخرًا فقدّمه. يظهر التغيير فورًا.
الصوت
{n} ث
أخّر
قدّم
علامة {n}
أُضيفت علامة
لا توجد علامات بعد. اضغط M أثناء المشاهدة لإضافة علامة.
اسم العلامة
حذف
الوقت (ساعات:دقائق:ثوانٍ)
انتقال
اكتب وقتًا مثل 1:30، ولا يزيد على {time}
انقر على صورة لتقريب ما حولها، وانقر مرتين للانتقال إليها.
أظهر الكل
من
إلى
المجلد
لم يُختر بعد
اختيار
تنزيل
إلغاء
اكتب بداية ونهاية صحيحتين، مثل 1:30
هذه الميزة تحتاج إلى برنامج ffmpeg، وهو غير موجود على هذا الجهاز.
{n} ملفات، نحو {size} غيغابايت
اختر مجلدًا أولًا
جارٍ التنزيل…
اكتمل: {files}
تنزيل مقطع من كل البثوث
إغلاق
استمع إلى {name}
إظهار دردشة {name} أو إخفاؤها
ابحث في الدردشة
تصغير الخط
تكبير الخط
أحدث الرسائل
تكتب في:
ادمجها في قائمة
افصلها
اكتب في دردشة {name}
كل الدردشات
بثوث مشتركة
شاهد مع من كانوا يبثّون في الوقت نفسه
مع {names}
بالتزامن مع {names}
{name} و{n} غيره
انقر لتشاهدهم معًا
أضف
نفس اللعبة فقط
أضف قناة أخرى، أو تابع قنواتك المفضلة، لترى ما بثّوه في الوقت نفسه.
لم يكن أحد ممن تتابعهم يبث في هذا الوقت. أضف قناة أخرى لأبحث فيها.
مباشر الآن
يمكن مشاهدة {n} بثوث معًا على الأكثر
عرض متعدد
المزيد
ابحث عن فئة
لم أجد فئة بهذا الاسم
{n} متابع
تابع القنوات بزر القلب، أو أضف قناة هنا.
سجّل الدخول إلى Kick أولًا
غير موجود على Kick
ردّ Kick بالخطأ {n}
هذا التسجيل غير متاح. قد يكون محذوفًا أو للمشتركين فقط.
هذا غير متاح مع Kick بعد
{name} اشترك في القناة
{n} أشهر
{name} أهدى {n} اشتراك
{name} استبدل: {what}
{name} حوّل {n} مشاهد إلى هنا
انقطع الاتصال
لم تُرسل الرسالة
حدث خطأ ما
يجب أن يكون بثّان على الأقل يعملان في هذه اللحظة
المساحة المتاحة في هذا القرص لا تكفي
صاحب البث
مشرف
مؤسس
مشترك
أهدى اشتراكات
موثّق
بوت
اللغة
اضغط OK للخيارات
اختر بثوثًا لمشاهدتها معًا
اكتب 3 أحرف على الأقل
المساحة
صوت فقط
العودة إلى المباشر
الدردشة فوق الفيديو
لحظات ذروة الدردشة
المتابعة من {time}
تابع المشاهدة
سريعة
متحركة
تعليقات متحركة
من البداية
كبير
قائمة
متوسط
اللحظات التي كانت فيها الدردشة أكثر نشاطًا
المقطع التالي
لا توجد لحظات ذروة واضحة في هذه الدردشة
عادية
إيقاف
الوضوح
الأصلية
تشغيل / إيقاف مؤقت
تشغيل المقاطع تباعًا
المقطع السابق
الجودة والصوت
جارٍ قراءة دردشة التسجيل كاملًا…
إعادة آخر الثواني
إعادة {n} ث
تم الحفظ: {name}
جارٍ الحفظ…
العرض
بطيئة
صغير
ملف أصغر
حجم النص
هذه القناة لا تحتفظ بتسجيلات لبثوثها
تعذّر تشغيل هذا المقطع
النصف العلوي
الربع العلوي
الصورة كاملة
أنشط بـ {n} مرة
تحسين الصورة
متوازن
قوي
كرت الشاشة يكبّر الصورة ويزيد حدّتها. يفيد أكثر عندما تكون دقة البث أقل من دقة الشاشة.
هذا الجهاز أبطأ من أن يحسّن الصورة، لذلك أُوقفت الميزة
تسجيل
تكرار جزء
المشاهدة لاحقًا
إزالة من المشاهدة لاحقًا
أضيف إلى المشاهدة لاحقًا
أزيل من المشاهدة لاحقًا
شوهد
أزرار القفز
أزرار القفز: {n} ث
{n} د
رجوع {n} ث
تقديم {n} ث
تكبير الصورة
Ctrl مع عجلة الفأرة للتكبير، واسحب للتحريك
العودة إلى الصورة كاملة
اعرض عليّ ما فاتني
أكمل من اللحظة نفسها
انتقل إلى أحدث لحظة
بعد التقطيع
اللحاق بالمباشر بتسريع خفيف
مفعّل
يبدأ هنا
ينتهي هنا
إيقاف التكرار
شاهد {n} ث فاتتك
فاتتك {n} ث. اضغط OK لمشاهدتها.
إيقاف وحفظ
بدء التسجيل
فتح المجلد
تُسجَّل قناتك دون حد. أما القنوات الأخرى فيُحفظ منها حتى 3 دقائق، لأن Kick لا يسمح إلا بالاحتفاظ بتسجيلات قناتك.
OK: تكبير، الأسهم: تحريك، رجوع: إنهاء
يتوقف التشغيل بعد {n} د
ترجمة
ترجمة MyMemory
ملاحظة عن {name}
أنت وحدك تراها، وتبقى على هذا الجهاز.
خيارات الدردشة
إيقاف حركة الإيموجي
دمج الرسائل المكررة
قراءة الرسائل بصوت مسموع
يُفتح في متصفحك
أضف رسالة جاهزة
رسائل جاهزة
كلمة أو اسم
البحث في الدردشة كلها
البحث فيما قبل
البحث فيما بعد
إيقاف
يبدأ من اللحظة الحالية. الساعة الواحدة من الدردشة تستغرق نحو 4 دقائق.
لا نتائج بعد
وصل البحث إلى {time}
بلغت خدمة الترجمة حدّها اليوم
التوقعات تستهلك نقاط القناة، لذلك تتم في صفحة Kick.
{a} و{b} في بث مشترك الآن
شاهدهما معًا
هل تفتح رابط Kick الذي نسخته؟
فتح
نبّهني عندما يبث اثنان ممن أتابعهم معًا
عندما يذكر عنوان أحدهما الآخر
اعرض فتح رابط Kick الذي نسخته
عند عودتك إلى Streamlign بعد نسخه
زر في متصفحك
انسخ هذا واجعله عنوان إشارة مرجعية جديدة، ثم اضغط عليها في أي صفحة من Kick.
نسخ
تم النسخ
نقل المتابَعات والإعدادات من التلفاز وإليه
نقل المتابَعات والإعدادات من الكمبيوتر وإليه
لا يُحذف شيء من أي جهاز.
في التلفاز افتح الإعدادات واختر البند نفسه فيظهر رمز. يجب أن يكون الجهازان على شبكة المنزل نفسها.
في Streamlign على الكمبيوتر افتح الإعدادات واختر البند نفسه واكتب هذا الرمز. أبقِ هذه النافذة مفتوحة حتى ينتهي النقل.
الرمز الظاهر على التلفاز
إرسال إلى التلفاز
جلب من التلفاز
إظهار الرمز
تم
أضيفت {n} قناة
لم يردّ التلفاز. تأكد من الرمز ومن أن الجهازين على الشبكة نفسها.
التلفاز غير متصل بشبكة منزلية
تنبيهات البث المباشر
أثناء فتح التطبيق
وأيضًا عند إغلاق التطبيق
الإشعارات غير مسموحة لهذا التطبيق. اسمح بها من إعدادات التلفاز.
مشاهدة
الأعلى صوتًا
ينتقل وحده إلى البث الذي يعلو صوته
أقوى لحظة مشتركة
لا توجد لحظة قوية في كل الدردشات معًا
اللحظة المشتركة {i} من {n}
جارٍ قراءة الدردشات…
نسخ رابط هذه اللحظة
نُسخ الرابط. يفتح في Streamlign كل البثوث عند هذه اللحظة، وفي غيره يفتح التسجيل على Kick.
الحفظ بصيغة
ملف لكل بث
فيديو واحد، جنبًا إلى جنب
فيديو واحد، بعضها فوق بعض
يمكن أن يصل طول الفيديو الواحد للجميع إلى {n} دقيقة
يُصنع الفيديو على هذا الجهاز، لذا قد يستغرق بضع دقائق.
فيديو واحد طولي للهاتف
البثوث
بدون دردشة
جارٍ رسم الدردشة…
جارٍ صنع الفيديو…
اختر واحدًا على الأقل
فيديو أقوى اللحظات
مدة كل لحظة
اصنع الفيديو
المدة الكلية: {time}
أقوى اللحظات
أداة حفظ الفيديو (ffmpeg)
تجمع الفيديوهات والمقاطع وتقصها وتصغّرها.
جاهزة
أداة مجانية يحتاجها Streamlign لحفظ الفيديوهات ودمجها. تُنزَّل من GitHub، من النسخ التي يشير إليها موقع ffmpeg.org.
تنزيل ffmpeg ({n} م.ب)
فشل التنزيل. تحقق من الاتصال وحاول مرة أخرى.
الهاتف كجهاز تحكم
امسح هذا الرمز بكاميرا هاتف على شبكة Wi-Fi نفسها، أو اكتب العنوان في متصفحه.
إرسال
التلفاز لا يستجيب. هل Streamlign مفتوح عليه؟
إيقاف
اكتب للبحث، أو الصق رابط Kick
انضم صديق
لا توجد غرفة بهذا الرمز. اطلب من صديقك أن يبدأها من جديد.
تعذر الوصول إلى الغرفة. تحقق من الاتصال.
نسخ الرابط
يرى كل من في الغرفة اللحظة نفسها. ويمكن لأي شخص التشغيل أو الإيقاف أو التنقل للجميع.
انضمام
مغادرة الغرفة
نُسخ الرابط. يفتحه صديقك ببرنامج Streamlign.
رمز الغرفة
تعمل الغرف عبر الخدمة المجانية ntfy.sh. وهي تنقل فقط رسائل مشفّرة عن اللحظة المعروضة.
ابدأ غرفة
تغييرات كثيرة في هذه الغرفة اليوم. حاول لاحقًا.
شاهد مع الأصدقاء
أنت في الغرفة {code}
الإشعارات غير مسموحة لهذا التطبيق. اسمح بها من إعدادات الهاتف.
الهاتف ليس على شبكة منزلية
الترجمة النصية
لا توجد ترجمة نصية لهذا البث
يصنع Kick الترجمة تلقائيًا من الكلام، لذلك فيها أخطاء. ولا يتعرف بعد على الكلام العربي.
التقاط صورة
رفع الصوت
الصوت حتى 200%
ذكرك {name} في دردشة {channel}
إشعار عندما يذكرني أحد
إشعار من ويندوز عندما يُكتب اسمك في الدردشة وأنت في نافذة أخرى
البثوث السابقة
أعد المحاولة
خيارات أخرى
OK: مشاهدة · اضغط OK مطولًا: خيارات أخرى
عمليات البحث الأخيرة
مسح
قنوات وفئات وبثوث
يبثّون معًا الآن
الفئات الشائعة
القنوات
لا أحد ممن تتابعهم في بث مباشر الآن
تابع قنوات لتظهر هنا أولًا
عام
التشغيل
الهاتف والكمبيوتر
لغة البثوث الشائعة
فتح القناة
الصورة والدردشة
التوزيع
البحث عن لحظة
فاتتك {n} ث. المس هنا لمشاهدتها.
اليسار
مخفية
تلقائي
أسود
داكن
بنفسجي
أبيض
لون مخصص
أخضر
نيلي
أزرق
سماوي
أخضر مزرق
زمردي
ليموني
كهرماني
برتقالي
أحمر
وردي
فضي
الشارات
إيموجي
البثوث المفتوحة
{n} رسائل في الثانية
جارٍ الاختبار…
متوقف 10 دقائق
الإعلانات
التبديل
لا يعطي Kick الدردشة الآن. ستُعاد المحاولة قريبًا.
إخفاء {name}
إخفاء المتوقفين عن البث
ملء الشاشة كلها
قد تُقص أطراف الصورة
يجب أن يبقى بث واحد
{name} متوقف عن البث في هذه اللحظة
حُذفت الرسالة
محظور
إسكات مؤقت
إظهار الرسائل المحذوفة
{name} فقط
العودة إلى كل البثوث
تقرير التشغيل
بقي القليل من الذاكرة في هذا الجهاز: يستمر {name} وحده
توقف التشغيل مؤقتًا: لم يبق في هذا الجهاز ما يكفي من الذاكرة
`,
fr: `
Regarder ensemble
Ajoutez au moins deux chaînes pour voir quand elles étaient en direct en même temps. Les rediffusions se lisent directement depuis Kick.
En commun parmi vos abonnements
Vus récemment
arrêté à {time}
Reprendre
Retirer
Retirer {name}
Nom de la chaîne
Ajouter une chaîne par son nom
Aucune chaîne Kick nommée {name}
Recherche dans leurs rediffusions…
Kick n’a aucune rediffusion où ces chaînes étaient en direct en même temps.
En direct en même temps
de {a} à {b}
maintenant
ensemble pendant {time}
{m} min
{h} h
{h} h {m} min
Chargement…
Impossible de charger ce stream
Préparation des streams…
Certaines rediffusions de {names} ne sont plus sur Kick et ont été ignorées
Retour
Faites glisser pour changer la largeur
Position
Reculer d’une minute
Avancer d’une minute
Lecture
Pause
Volume
Commencer ici
Afficher le début
Masque tout ce qui précède ce moment. Vous pourrez l’afficher à nouveau.
Aller à un moment
Chercher par images
Ajouter un repère
Repères
Aligner par le son
Compare le son autour de ce moment et corrige l’écart
Régler à la main
Chat
Qualité
Vitesse
Qualité automatique
Télécharger un extrait
Plein écran
Tous les sons
Grille
Un grand
Un seul
Chat sous chaque vidéo
Vidéos au centre, chats sur les côtés
Chat à côté de chaque vidéo
Position du chat
Chat à gauche
Chat à droite
Chat en bas
Tous les chats fusionnés
Tous les chats côte à côte
Chat de {name}
Hors ligne, retour dans {time}
Ce stream est terminé
Heure réelle : {time}
En attente du chargement des streams…
Correction de la synchronisation…
À l’écoute
Alignement du son…
Alignés par le son
Alignés, mais sans certitude pour {names}
Aucun son commun net ici. Les streams suivent leur heure réelle. Réessayez quand ils parlent ensemble.
Si un stream est en retard, avancez-le. L’effet est immédiat.
Son
{n} s
Reculer
Avancer
Repère {n}
Repère ajouté
Aucun repère. Appuyez sur M pendant la lecture pour en ajouter un.
Nom du repère
Supprimer
Temps (heures:minutes:secondes)
Aller
Écrivez un temps comme 1:30, jusqu’à {time}
Cliquez sur une image pour voir de plus près, double-cliquez pour y aller.
Tout afficher
De
À
Dossier
Pas encore choisi
Choisir
Télécharger
Annuler
Écrivez un début et une fin valides, comme 1:30
Cette fonction nécessite ffmpeg, introuvable sur cet appareil.
{n} fichiers, environ {size} Go
Choisissez d’abord un dossier
Téléchargement…
Terminé : {files}
Télécharger un extrait de chaque stream
Fermer
Écouter {name}
Afficher ou masquer le chat de {name}
Rechercher dans le chat
Texte plus petit
Texte plus grand
Derniers messages
Écrire à :
Fusionner en une liste
Séparer
Écrire dans le chat de {name}
Tous les chats
Streams en commun
Regarder avec ceux qui étaient en direct en même temps
Avec {names}
En même temps que {names}
{name} et {n} autres
Cliquez pour les regarder ensemble
Ajouter
Même jeu uniquement
Ajoutez une autre chaîne ou suivez vos favorites pour voir ce qu’elles ont diffusé en même temps.
Aucune chaîne suivie n’était en direct à ce moment. Ajoutez-en une autre pour y chercher.
En direct maintenant
Jusqu’à {n} streams peuvent être regardés ensemble
Multi-vue
Plus
Chercher une catégorie
Aucune catégorie trouvée
{n} abonnés
Suivez des chaînes avec le cœur, ou ajoutez-en une ici.
Connectez-vous d’abord à Kick
Introuvable sur Kick
Kick a répondu avec l’erreur {n}
Cette rediffusion n’est pas disponible. Elle est peut-être supprimée ou réservée aux abonnés.
Cela ne fonctionne pas encore avec Kick
{name} s’est abonné
{n} mois
{name} a offert {n} abonnements
{name} a utilisé : {what}
{name} a amené {n} spectateurs ici
Connexion perdue
Le message n’a pas été envoyé
Une erreur s’est produite
Au moins deux streams doivent être en cours à ce moment
Espace insuffisant sur ce disque
Diffuseur
Modérateur
Fondateur
Abonné
Abonnements offerts
Vérifié
Bot
Langue
Appuyez sur OK pour les options
Choisissez les streams à regarder ensemble
Saisissez au moins 3 lettres
Zone
Audio seul
Retour au direct
Chat sur la vidéo
Pics du chat
Reprendre à {time}
Continuer à regarder
Rapide
Défilant
Commentaires défilants
Depuis le début
Grand
Liste
Moyen
Moments où le chat était le plus actif
Clip suivant
Aucun pic net dans ce chat
Normale
Désactivé
Opacité
Original
Lecture / pause
Lire à la suite
Clip précédent
Qualité et volume
Lecture du chat de tout l'enregistrement…
Revoir les dernières secondes
Revoir {n} s
Enregistré : {name}
Enregistrement…
Afficher
Lente
Petit
Fichier plus léger
Taille du texte
Cette chaîne ne conserve pas les enregistrements de ses streams
Impossible de lire ce clip
Moitié supérieure
Quart supérieur
Toute l'image
{n}× plus actif
Image plus nette
Équilibré
Fort
La carte graphique agrandit l'image et la rend plus nette. C'est surtout utile quand le stream est plus petit que l'écran.
Cet appareil est trop lent pour améliorer l'image, la fonction a été désactivée
Enregistrer
Répéter un passage
À regarder plus tard
Retirer de À regarder plus tard
Ajouté à À regarder plus tard
Retiré de À regarder plus tard
Vu
Boutons de saut
Boutons de saut : {n} s
{n} min
Reculer de {n} s
Avancer de {n} s
Zoom
Ctrl + molette pour zoomer, glisser pour déplacer
Revenir à l'image entière
Proposer ce que j'ai manqué
Reprendre au même moment
Aller au moment le plus récent
Après une coupure
Rattraper le direct en douceur
Activé
Commence ici
Finit ici
Arrêter la répétition
Voir les {n} s manquées
Vous avez manqué {n} s. Appuyez sur OK pour les voir.
Arrêter et enregistrer
Démarrer l'enregistrement
Ouvrir le dossier
Votre propre chaîne est enregistrée sans limite. Pour les autres chaînes, 3 minutes au plus sont gardées, car Kick n'autorise à conserver que les enregistrements de sa propre chaîne.
OK : agrandir, flèches : déplacer, Retour : terminer
La lecture s'arrête dans {n} min
Traduire
Traduit par MyMemory
Note sur {name}
Vous seul la voyez. Elle reste sur cet appareil.
Options du chat
Figer les emotes
Regrouper les messages répétés
Lire les messages à voix haute
S'ouvre dans votre navigateur
Ajouter un message prêt
Messages prêts
Mot ou nom
Chercher dans tout le chat
Chercher avant
Chercher après
Arrêter
La recherche part du moment présent. Une heure de chat prend environ 4 minutes.
Rien trouvé pour l'instant
Recherché jusqu'à {time}
Le service de traduction a atteint sa limite du jour
Les prédictions dépensent des points de chaîne, elles se font donc sur la page Kick.
{a} et {b} sont en direct ensemble
Regarder les deux
Ouvrir le lien Kick que vous avez copié ?
Ouvrir
Me prévenir quand deux chaînes suivies sont en direct ensemble
Quand le titre de l’une nomme l’autre
Proposer d’ouvrir un lien Kick copié
Quand vous revenez dans Streamlign après l’avoir copié
Un bouton dans votre navigateur
Copiez ceci, faites-en l’adresse d’un nouveau favori, puis appuyez sur ce favori sur n’importe quelle page Kick.
Copier
Copié
Transférer les suivis et réglages vers ou depuis la télé
Transférer les suivis et réglages vers ou depuis l’ordinateur
Rien n’est supprimé d’un côté ni de l’autre.
Sur la télé, ouvrez Paramètres et choisissez la même option : un code s’affiche. Les deux appareils doivent être sur le même réseau domestique.
Dans Streamlign sur l’ordinateur, ouvrez Paramètres, choisissez la même option et tapez ce code. Gardez cette fenêtre ouverte jusqu’à la fin.
Code de la télé
Envoyer vers la télé
Récupérer de la télé
Afficher le code
Terminé
{n} chaînes ajoutées
La télé n’a pas répondu. Vérifiez le code et que les deux sont sur le même réseau.
La télé n’est pas sur un réseau domestique
Alertes de direct
Quand l’application est ouverte
Aussi quand l’application est fermée
Les notifications ne sont pas autorisées pour cette application. Autorisez-les dans les paramètres de la télé.
Regarder
Le plus fort
Passe tout seul au stream dont le son monte
Moment commun le plus fort
Aucun moment n’a été fort dans tous les chats à la fois
Moment commun {i} sur {n}
Lecture des chats…
Copier un lien vers ce moment
Lien copié. Dans Streamlign, il ouvre tous les streams à ce moment ; ailleurs, il ouvre l’enregistrement sur Kick.
Enregistrer sous forme de
Un fichier par stream
Une seule vidéo, côte à côte
Une seule vidéo, l’un au-dessus de l’autre
Une vidéo commune peut durer jusqu’à {n} minutes
La vidéo est créée sur cet appareil, cela peut donc prendre quelques minutes.
Une seule vidéo, verticale pour téléphone
Streams
Sans chat
Dessin du chat…
Création de la vidéo…
Choisissez-en au moins un
Vidéo des meilleurs moments
Durée de chaque moment
Créer la vidéo
Durée totale : {time}
Meilleurs moments
Outil d’enregistrement vidéo (ffmpeg)
Assemble, coupe et réduit les vidéos et les clips.
Prêt
Un outil gratuit dont Streamlign a besoin pour enregistrer et assembler des vidéos. Il vient de GitHub, des versions indiquées par ffmpeg.org.
Obtenir ffmpeg ({n} Mo)
Le téléchargement a échoué. Vérifiez la connexion et réessayez.
Téléphone comme télécommande
Scannez ceci avec l’appareil photo d’un téléphone sur le même Wi-Fi, ou saisissez l’adresse dans son navigateur.
Envoyer
La télé ne répond pas. Streamlign y est-il ouvert ?
Désactiver
Écrivez pour chercher, ou collez un lien Kick
Un ami a rejoint
Aucune salle avec ce code. Demandez à votre ami de la relancer.
La salle est injoignable. Vérifiez la connexion.
Copier le lien
Tout le monde dans la salle voit le même moment. Chacun peut lire, mettre en pause ou avancer pour tous.
Rejoindre
Quitter la salle
Lien copié. Votre ami l’ouvre avec Streamlign.
Code de la salle
Les salles passent par le service gratuit ntfy.sh. Il ne transmet que des messages chiffrés sur le moment affiché.
Créer une salle
Trop de changements dans cette salle aujourd’hui. Réessayez plus tard.
Regarder avec des amis
Vous êtes dans la salle {code}
Les notifications ne sont pas autorisées pour cette appli. Autorisez-les dans les réglages du téléphone.
Le téléphone n’est pas sur un réseau domestique
Sous-titres
Ce stream n’a pas de sous-titres
Kick crée les sous-titres automatiquement à partir de la parole, ils contiennent donc des erreurs. L’arabe parlé n’est pas encore reconnu.
Prendre une photo
Son plus fort
Volume jusqu’à 200 %
{name} vous a mentionné dans le chat de {channel}
Notification quand on me mentionne
Une notification Windows quand votre nom est écrit dans le chat et qu’une autre fenêtre est devant
Streams passés
Réessayer
Plus de choix
OK : regarder · OK maintenu : plus de choix
Recherches récentes
Effacer
Chaînes, catégories et streams
En direct ensemble
Catégories populaires
Chaînes
Aucune chaîne suivie n'est en direct
Suivez des chaînes : elles apparaîtront ici en premier
Général
Lecture
Téléphone et ordinateur
Langue des streams populaires
Ouvrir la chaîne
Image et chat
Disposition
Trouver un moment
Vous avez manqué {n} s. Touchez ici pour les voir.
Gauche
Masqué
Automatique
Noir
Sombre
Violet
Blanc
Couleur personnalisée
Vert
Indigo
Bleu
Bleu ciel
Bleu-vert
Émeraude
Citron vert
Ambre
Orange
Rouge
Rose
Argent
Badges
Emoji
Streams ouverts
{n} messages par seconde
Test en cours…
En pause pendant 10 minutes
Publicités
Basculement
Kick ne donne pas le chat pour le moment. Nouvel essai bientôt.
Masquer {name}
Masquer les streams hors ligne
Remplir tout l’écran
Les bords des images peuvent être coupés
Un stream doit rester
{name} est hors ligne à ce moment
Message supprimé
Banni
Exclu temporairement
Afficher les messages supprimés
{name} seulement
Revenir à tous les streams
Rapport de lecture
Il reste peu de mémoire sur cet appareil : seul {name} continue
Lecture en pause : il reste trop peu de mémoire sur cet appareil
`,
de: `
Gemeinsam ansehen
Füge zwei oder mehr Kanäle hinzu, um zu sehen, wann sie gleichzeitig live waren. Aufzeichnungen laufen direkt von Kick.
Gemeinsam bei Kanälen, denen du folgst
Zuletzt angesehen
angehalten bei {time}
Fortsetzen
Entfernen
{name} entfernen
Kanalname
Kanal per Name hinzufügen
Kein Kick-Kanal namens {name}
Aufzeichnungen werden durchsucht…
Kick hat keine Aufzeichnungen, in denen sie gleichzeitig live waren.
Gleichzeitig live
{a} bis {b}
jetzt
{time} gemeinsam
{m} Min.
{h} Std.
{h} Std. {m} Min.
Wird geladen…
Dieser Stream konnte nicht geladen werden
Streams werden vorbereitet…
Einige Aufzeichnungen von {names} sind nicht mehr auf Kick und wurden übersprungen
Zurück
Ziehen, um die Breite zu ändern
Position
1 Minute zurück
1 Minute vor
Abspielen
Pause
Lautstärke
Hier beginnen
Anfang anzeigen
Blendet alles vor diesem Moment aus. Du kannst es später wieder anzeigen.
Zu Zeit springen
Mit Bildern suchen
Marke setzen
Marken
Nach Ton abgleichen
Vergleicht den Ton um diesen Moment und korrigiert den Unterschied
Von Hand anpassen
Chat
Qualität
Tempo
Automatische Qualität
Clip herunterladen
Vollbild
Alle Töne
Raster
Einer groß
Nur einer
Chat unter jedem Video
Videos in der Mitte, Chats an den Seiten
Chat neben jedem Video
Chat-Position
Chat links
Chat rechts
Chat unten
Alle Chats zusammen
Alle Chats nebeneinander
Chat von {name}
Offline, zurück in {time}
Dieser Stream ist beendet
Echte Zeit: {time}
Warten auf die Streams…
Synchronisierung wird korrigiert…
Zu hören
Ton wird abgeglichen…
Nach Ton abgeglichen
Abgeglichen, aber unsicher bei {names}
Hier gibt es keinen klaren gemeinsamen Ton. Die Streams folgen ihrer echten Zeit. Versuche es, wenn sie miteinander sprechen.
Wenn ein Stream hinterherhinkt, schiebe ihn vor. Änderungen wirken sofort.
Ton
{n} s
Zurückschieben
Vorschieben
Marke {n}
Marke gesetzt
Noch keine Marken. Drücke beim Ansehen M, um eine zu setzen.
Name der Marke
Löschen
Zeit (Stunden:Minuten:Sekunden)
Los
Gib eine Zeit wie 1:30 ein, höchstens {time}
Klicke auf ein Bild für mehr Details, doppelklicke, um dorthin zu springen.
Alles anzeigen
Von
Bis
Ordner
Noch nicht gewählt
Wählen
Herunterladen
Abbrechen
Gib einen gültigen Anfang und ein Ende ein, z. B. 1:30
Dafür wird ffmpeg benötigt, das auf diesem Gerät nicht gefunden wurde.
{n} Dateien, etwa {size} GB
Wähle zuerst einen Ordner
Wird heruntergeladen…
Fertig: {files}
Clip von jedem Stream herunterladen
Schließen
{name} anhören
Chat von {name} ein- oder ausblenden
Chat durchsuchen
Kleinerer Text
Größerer Text
Neueste Nachrichten
Schreiben an:
Zu einer Liste zusammenfassen
Trennen
Im Chat von {name} schreiben
Alle Chats
Gemeinsame Streams
Mit denen ansehen, die gleichzeitig live waren
Mit {names}
Gleichzeitig mit {names}
{name} und {n} weitere
Klicken, um sie gemeinsam anzusehen
Hinzufügen
Nur gleiches Spiel
Füge einen weiteren Kanal hinzu oder folge deinen Favoriten, um zu sehen, was sie gleichzeitig gestreamt haben.
Niemand, dem du folgst, war zu dieser Zeit live. Füge einen weiteren Kanal hinzu.
Jetzt live
Bis zu {n} Streams können gemeinsam angesehen werden
Multi-Ansicht
Mehr
Kategorie suchen
Keine Kategorie gefunden
{n} Follower
Folge Kanälen mit dem Herz oder füge hier einen hinzu.
Melde dich zuerst bei Kick an
Auf Kick nicht gefunden
Kick antwortete mit Fehler {n}
Diese Aufzeichnung ist nicht verfügbar. Sie wurde vielleicht gelöscht oder ist nur für Abonnenten.
Das funktioniert mit Kick noch nicht
{name} hat abonniert
{n} Monate
{name} hat {n} Abos verschenkt
{name} hat eingelöst: {what}
{name} hat {n} Zuschauer mitgebracht
Verbindung verloren
Die Nachricht wurde nicht gesendet
Etwas ist schiefgelaufen
Mindestens zwei Streams müssen in diesem Moment laufen
Nicht genug Speicherplatz auf diesem Laufwerk
Streamer
Moderator
Gründer
Abonnent
Verschenkte Abos
Verifiziert
Bot
Sprache
OK für Optionen drücken
Streams zum gemeinsamen Ansehen wählen
Mindestens 3 Buchstaben eingeben
Bereich
Nur Ton
Zurück zu Live
Chat über dem Video
Chat-Höhepunkte
Weiter ab {time}
Weiterschauen
Schnell
Fließend
Fließende Kommentare
Von Anfang an
Groß
Liste
Mittel
Momente, in denen der Chat am aktivsten war
Nächster Clip
Keine deutlichen Höhepunkte in diesem Chat
Normal
Aus
Deckkraft
Original
Wiedergabe / Pause
Nacheinander abspielen
Vorheriger Clip
Qualität und Lautstärke
Chat der ganzen Aufzeichnung wird gelesen…
Letzte Sekunden wiederholen
{n} s wiederholen
Gespeichert: {name}
Wird gespeichert…
Anzeigen
Langsam
Klein
Kleinere Datei
Textgröße
Dieser Kanal behält keine Aufzeichnungen seiner Streams
Dieser Clip konnte nicht abgespielt werden
Obere Hälfte
Oberes Viertel
Ganzes Bild
{n}× aktiver
Klareres Bild
Ausgewogen
Stark
Die Grafikkarte vergrößert und schärft das Bild. Das hilft am meisten, wenn der Stream kleiner als der Bildschirm ist.
Dieses Gerät ist zu langsam, um das Bild zu verbessern, daher wurde es ausgeschaltet
Aufnehmen
Abschnitt wiederholen
Später ansehen
Aus „Später ansehen“ entfernen
Zu „Später ansehen“ hinzugefügt
Aus „Später ansehen“ entfernt
Gesehen
Sprungtasten
Sprungtasten: {n} s
{n} Min.
{n} s zurück
{n} s vor
Zoom
Strg + Mausrad zum Zoomen, Ziehen zum Bewegen
Zurück zum ganzen Bild
Verpasstes anbieten
Am selben Moment weitermachen
Zum neuesten Moment springen
Nach einem Ruckler
Sanft zum Live-Moment aufholen
Ein
Beginnt hier
Endet hier
Wiederholung beenden
Verpasste {n} s ansehen
Du hast {n} s verpasst. Drücke OK, um sie anzusehen.
Beenden und speichern
Aufnahme starten
Ordner öffnen
Dein eigener Kanal wird unbegrenzt aufgenommen. Von anderen Kanälen werden bis zu 3 Minuten gespeichert, weil Kick nur Aufnahmen des eigenen Kanals erlaubt.
OK: größer, Pfeile: bewegen, Zurück: fertig
Die Wiedergabe endet in {n} Min.
Übersetzen
Übersetzt von MyMemory
Notiz zu {name}
Nur du siehst sie. Sie bleibt auf diesem Gerät.
Chat-Optionen
Emotes anhalten
Wiederholte Nachrichten zusammenfassen
Nachrichten vorlesen
Öffnet sich in deinem Browser
Fertige Nachricht hinzufügen
Fertige Nachrichten
Wort oder Name
Den ganzen Chat durchsuchen
Davor suchen
Danach suchen
Stopp
Die Suche beginnt beim jetzigen Moment. Eine Stunde Chat dauert etwa 4 Minuten.
Noch nichts gefunden
Durchsucht bis {time}
Der Übersetzungsdienst hat sein Tageslimit erreicht
Vorhersagen kosten Kanalpunkte und werden deshalb auf der Kick-Seite gemacht.
{a} und {b} sind zusammen live
Beide ansehen
Den kopierten Kick-Link öffnen?
Öffnen
Melden, wenn zwei gefolgte Kanäle zusammen live sind
Wenn der Titel des einen den anderen nennt
Anbieten, einen kopierten Kick-Link zu öffnen
Wenn du nach dem Kopieren zu Streamlign zurückkehrst
Eine Schaltfläche im Browser
Kopiere dies, trage es als Adresse eines neuen Lesezeichens ein und klicke das Lesezeichen auf einer beliebigen Kick-Seite an.
Kopieren
Kopiert
Gefolgte Kanäle und Einstellungen zum oder vom Fernseher übertragen
Gefolgte Kanäle und Einstellungen zum oder vom Computer übertragen
Auf keiner Seite wird etwas entfernt.
Öffne am Fernseher die Einstellungen und wähle denselben Eintrag: Er zeigt einen Code. Beide müssen im selben Heimnetz sein.
Öffne in Streamlign am Computer die Einstellungen, wähle denselben Eintrag und gib diesen Code ein. Lass dies offen, bis es fertig ist.
Code vom Fernseher
An den Fernseher senden
Vom Fernseher holen
Code anzeigen
Fertig
{n} Kanäle hinzugefügt
Der Fernseher hat nicht geantwortet. Prüfe den Code und ob beide im selben Netz sind.
Der Fernseher ist in keinem Heimnetz
Live-Hinweise
Solange die App offen ist
Auch wenn die App geschlossen ist
Hinweise sind für diese App nicht erlaubt. Erlaube sie in den Einstellungen des Fernsehers.
Ansehen
Am lautesten
Wechselt von selbst zu dem Stream, der laut wird
Stärkster gemeinsamer Moment
Kein Moment war in allen Chats zugleich stark
Gemeinsamer Moment {i} von {n}
Chats werden gelesen…
Link zu diesem Moment kopieren
Link kopiert. In Streamlign öffnet er alle Streams an dieser Stelle, sonst die Aufzeichnung auf Kick.
Speichern als
Eine Datei pro Stream
Ein Video, nebeneinander
Ein Video, übereinander
Ein gemeinsames Video kann bis zu {n} Minuten lang sein
Das Video wird auf diesem Gerät erstellt, das kann einige Minuten dauern.
Ein Video, hochkant fürs Handy
Streams
Ohne Chat
Chat wird gezeichnet…
Video wird erstellt…
Mindestens einen auswählen
Video der besten Momente
Länge jedes Moments
Video erstellen
Gesamtlänge: {time}
Beste Momente
Werkzeug zum Speichern von Videos (ffmpeg)
Verbindet, schneidet und verkleinert Videos und Clips.
Bereit
Ein kostenloses Werkzeug, das Streamlign zum Speichern und Verbinden von Videos braucht. Es kommt von GitHub, aus den Paketen, auf die ffmpeg.org verweist.
ffmpeg holen ({n} MB)
Der Download ist fehlgeschlagen. Verbindung prüfen und erneut versuchen.
Handy als Fernbedienung
Mit der Kamera eines Handys im selben WLAN scannen oder die Adresse in dessen Browser eingeben.
Senden
Der Fernseher antwortet nicht. Ist Streamlign dort geöffnet?
Ausschalten
Zum Suchen tippen oder einen Kick-Link einfügen
Ein Freund ist beigetreten
Kein Raum mit diesem Code. Bitte deinen Freund, ihn neu zu starten.
Der Raum ist nicht erreichbar. Verbindung prüfen.
Link kopieren
Alle im Raum sehen denselben Moment. Jeder kann für alle abspielen, pausieren oder springen.
Beitreten
Raum verlassen
Link kopiert. Dein Freund öffnet ihn mit Streamlign.
Raumcode
Räume laufen über den kostenlosen Dienst ntfy.sh. Er leitet nur verschlüsselte Nachrichten über den gezeigten Moment weiter.
Raum starten
Heute zu viele Änderungen in diesem Raum. Versuche es später noch einmal.
Mit Freunden schauen
Du bist im Raum {code}
Benachrichtigungen sind für diese App nicht erlaubt. Erlaube sie in den Einstellungen des Handys.
Das Handy ist nicht in einem Heimnetz
Untertitel
Dieser Stream hat keine Untertitel
Kick erstellt die Untertitel automatisch aus der Sprache, daher enthalten sie Fehler. Gesprochenes Arabisch wird noch nicht erkannt.
Bild aufnehmen
Lauterer Ton
Lautstärke bis 200 %
{name} hat dich im Chat von {channel} erwähnt
Hinweis, wenn mich jemand erwähnt
Ein Windows-Hinweis, wenn dein Name im Chat steht und ein anderes Fenster vorne ist
Vergangene Streams
Erneut versuchen
Mehr Auswahl
OK: ansehen · OK halten: mehr Auswahl
Letzte Suchen
Löschen
Kanäle, Kategorien und Streams
Jetzt gemeinsam live
Beliebte Kategorien
Kanäle
Niemand, dem du folgst, ist gerade live
Folge Kanälen, dann erscheinen sie hier zuerst
Allgemein
Wiedergabe
Telefon und Computer
Sprache der beliebten Streams
Kanal öffnen
Bild und Chat
Anordnung
Einen Moment finden
Du hast {n} s verpasst. Hier berühren, um sie zu sehen.
Links
Ausgeblendet
Automatisch
Schwarz
Dunkel
Lila
Weiß
Eigene Farbe
Grün
Indigo
Blau
Himmelblau
Petrol
Smaragd
Limette
Bernstein
Orange
Rot
Rosa
Silber
Abzeichen
Emoji
Offene Streams
{n} Nachrichten pro Sekunde
Wird getestet…
10 Minuten pausiert
Werbung
Umschalten
Kick liefert den Chat gerade nicht. Neuer Versuch in Kürze.
{name} ausblenden
Streams ausblenden, die offline sind
Ganzen Bildschirm füllen
Die Bildränder können abgeschnitten werden
Ein Stream muss bleiben
{name} ist in diesem Moment offline
Nachricht gelöscht
Gebannt
Vorübergehend gesperrt
Gelöschte Nachrichten anzeigen
Nur {name}
Zurück zu allen Streams
Wiedergabebericht
Auf diesem Gerät ist kaum noch Speicher frei: nur {name} läuft weiter
Wiedergabe angehalten: Auf diesem Gerät ist zu wenig Speicher frei
`,
es: `
Ver juntos
Añade dos o más canales para ver cuándo estuvieron en directo a la vez. Las grabaciones se ven directamente desde Kick.
En común entre los que sigues
Vistos hace poco
parado en {time}
Continuar
Quitar
Quitar a {name}
Nombre del canal
Añadir un canal por nombre
No hay ningún canal de Kick llamado {name}
Buscando en sus grabaciones…
Kick no tiene grabaciones en las que estuvieran en directo a la vez.
En directo a la vez
de {a} a {b}
ahora
juntos durante {time}
{m} min
{h} h
{h} h {m} min
Cargando…
No se pudo cargar esta emisión
Preparando las emisiones…
Algunas grabaciones de {names} ya no están en Kick y se han omitido
Atrás
Arrastra para cambiar el ancho
Posición
1 minuto atrás
1 minuto adelante
Reproducir
Pausa
Volumen
Empezar aquí
Mostrar el principio
Oculta todo lo anterior a este momento. Puedes volver a mostrarlo después.
Ir a un momento
Buscar por imágenes
Añadir marca
Marcas
Ajustar por sonido
Compara el sonido alrededor de este momento y corrige la diferencia
Ajustar a mano
Chat
Calidad
Velocidad
Calidad automática
Descargar un clip
Pantalla completa
Todos los sonidos
Cuadrícula
Uno grande
Solo uno
Chat debajo de cada vídeo
Vídeos en el centro, chats a los lados
Chat junto a cada vídeo
Posición del chat
Chat a la izquierda
Chat a la derecha
Chat abajo
Todos los chats unidos
Todos los chats lado a lado
Chat de {name}
Desconectado, vuelve en {time}
Esta emisión ha terminado
Hora real: {time}
Esperando a que carguen las emisiones…
Corrigiendo la sincronización…
Escuchando
Ajustando el sonido…
Ajustadas por sonido
Ajustadas, pero sin certeza sobre {names}
Aquí no hay un sonido común claro. Las emisiones siguen su hora real. Prueba cuando hablen juntos.
Si una emisión va con retraso, adelántala. Los cambios se ven al momento.
Sonido
{n} s
Retrasar
Adelantar
Marca {n}
Marca añadida
Aún no hay marcas. Pulsa M mientras miras para añadir una.
Nombre de la marca
Eliminar
Tiempo (horas:minutos:segundos)
Ir
Escribe un tiempo como 1:30, hasta {time}
Haz clic en una imagen para acercarte y doble clic para ir allí.
Mostrar todo
Desde
Hasta
Carpeta
Sin elegir
Elegir
Descargar
Cancelar
Escribe un inicio y un final válidos, como 1:30
Esto necesita ffmpeg, que no se encontró en este dispositivo.
{n} archivos, unos {size} GB
Elige primero una carpeta
Descargando…
Terminado: {files}
Descargar un clip de cada emisión
Cerrar
Escuchar a {name}
Mostrar u ocultar el chat de {name}
Buscar en el chat
Texto más pequeño
Texto más grande
Mensajes más recientes
Escribir a:
Unir en una lista
Separar
Escribir en el chat de {name}
Todos los chats
Emisiones en común
Ver con quienes estaban en directo a la vez
Con {names}
A la vez que {names}
{name} y {n} más
Haz clic para verlos juntos
Añadir
Solo el mismo juego
Añade otro canal o sigue a tus favoritos para ver qué emitieron a la vez.
Nadie a quien sigues estaba en directo entonces. Añade otro canal para buscar en él.
En directo ahora
Se pueden ver juntas hasta {n} emisiones
Multivista
Más
Buscar una categoría
No se encontró ninguna categoría
{n} seguidores
Sigue canales con el corazón o añade uno aquí.
Primero inicia sesión en Kick
No está en Kick
Kick respondió con el error {n}
Esta grabación no está disponible. Puede estar eliminada o ser solo para suscriptores.
Esto aún no funciona con Kick
{name} se ha suscrito
{n} meses
{name} regaló {n} suscripciones
{name} canjeó: {what}
{name} trajo {n} espectadores
Conexión perdida
El mensaje no se envió
Algo salió mal
Al menos dos emisiones deben estar activas en este momento
No hay suficiente espacio en este disco
Streamer
Moderador
Fundador
Suscriptor
Suscripciones regaladas
Verificado
Bot
Idioma
Pulsa OK para ver opciones
Elige emisiones para verlas juntas
Escribe al menos 3 letras
Zona
Solo audio
Volver al directo
Chat sobre el vídeo
Picos del chat
Continuar desde {time}
Seguir viendo
Rápida
En movimiento
Comentarios en movimiento
Desde el principio
Grande
Lista
Mediano
Momentos con más actividad en el chat
Clip siguiente
No hay picos claros en este chat
Normal
Desactivado
Opacidad
Original
Reproducir / pausar
Reproducir uno tras otro
Clip anterior
Calidad y volumen
Leyendo el chat de toda la grabación…
Repetir los últimos segundos
Repetir {n} s
Guardado: {name}
Guardando…
Mostrar
Lenta
Pequeño
Archivo más pequeño
Tamaño del texto
Este canal no guarda grabaciones de sus directos
No se pudo reproducir este clip
Mitad superior
Cuarto superior
Toda la imagen
{n}× más activo
Imagen más nítida
Equilibrado
Fuerte
La tarjeta gráfica amplía la imagen y la hace más nítida. Ayuda más cuando el directo es más pequeño que la pantalla.
Este dispositivo es demasiado lento para mejorar la imagen, así que se ha desactivado
Grabar
Repetir una parte
Ver más tarde
Quitar de Ver más tarde
Añadido a Ver más tarde
Quitado de Ver más tarde
Visto
Botones de salto
Botones de salto: {n} s
{n} min
Retroceder {n} s
Avanzar {n} s
Zoom
Ctrl + rueda para ampliar, arrastra para mover
Volver a la imagen completa
Ofrecer lo que me perdí
Seguir desde el mismo momento
Ir al momento más reciente
Después de un corte
Alcanzar el directo suavemente
Sí
Empieza aquí
Termina aquí
Dejar de repetir
Ver los {n} s que te perdiste
Te perdiste {n} s. Pulsa OK para verlos.
Parar y guardar
Empezar a grabar
Abrir la carpeta
Tu propio canal se graba sin límite. De otros canales se guardan hasta 3 minutos, porque Kick solo permite conservar grabaciones de tu propio canal.
OK: ampliar, flechas: mover, Atrás: terminar
La reproducción se detiene en {n} min
Traducir
Traducido por MyMemory
Nota sobre {name}
Solo tú la ves. Se queda en este dispositivo.
Opciones del chat
Detener el movimiento de los emotes
Agrupar mensajes repetidos
Leer los mensajes en voz alta
Se abre en tu navegador
Añadir un mensaje preparado
Mensajes preparados
Palabra o nombre
Buscar en todo el chat
Buscar antes
Buscar después
Detener
Empieza en el momento actual. Una hora de chat tarda unos 4 minutos.
Nada encontrado todavía
Buscado hasta {time}
El servicio de traducción alcanzó su límite de hoy
Las predicciones gastan puntos del canal, por eso se hacen en la página de Kick.
{a} y {b} están en directo juntos
Ver los dos
¿Abrir el enlace de Kick que copiaste?
Abrir
Avisarme cuando dos que sigo estén en directo juntos
Cuando el título de uno nombra al otro
Ofrecer abrir un enlace de Kick copiado
Cuando vuelves a Streamlign después de copiarlo
Un botón en tu navegador
Copia esto, ponlo como dirección de un marcador nuevo y pulsa ese marcador en cualquier página de Kick.
Copiar
Copiado
Pasar seguidos y ajustes a la TV o desde ella
Pasar seguidos y ajustes al ordenador o desde él
No se elimina nada en ningún lado.
En la TV abre Ajustes y elige la misma opción: muestra un código. Ambos deben estar en la misma red doméstica.
En Streamlign en el ordenador abre Ajustes, elige la misma opción y escribe este código. Mantén esto abierto hasta que termine.
Código de la TV
Enviar a la TV
Traer de la TV
Mostrar el código
Hecho
{n} canales añadidos
La TV no respondió. Comprueba el código y que ambos estén en la misma red.
La TV no está en una red doméstica
Avisos de directo
Con la aplicación abierta
También con la aplicación cerrada
Las notificaciones no están permitidas para esta aplicación. Permítelas en los ajustes de la TV.
Ver
El más ruidoso
Pasa solo al directo que sube de volumen
Momento compartido más intenso
Ningún momento fue intenso en todos los chats a la vez
Momento compartido {i} de {n}
Leyendo los chats…
Copiar un enlace a este momento
Enlace copiado. En Streamlign abre todos los directos en este momento; en otro lugar abre la grabación en Kick.
Guardar como
Un archivo por directo
Un solo vídeo, lado a lado
Un solo vídeo, uno encima de otro
Un vídeo conjunto puede durar hasta {n} minutos
El vídeo se crea en este dispositivo, así que puede tardar unos minutos.
Un solo vídeo, vertical para el móvil
Directos
Sin chat
Dibujando el chat…
Creando el vídeo…
Elige al menos uno
Vídeo de los mejores momentos
Duración de cada momento
Crear el vídeo
Duración total: {time}
Mejores momentos
Herramienta para guardar vídeos (ffmpeg)
Une, corta y reduce vídeos y clips.
Listo
Una herramienta gratuita que Streamlign necesita para guardar y unir vídeos. Viene de GitHub, de las versiones que indica ffmpeg.org.
Obtener ffmpeg ({n} MB)
La descarga ha fallado. Comprueba la conexión e inténtalo de nuevo.
Teléfono como mando
Escanéalo con la cámara de un teléfono en la misma Wi-Fi, o escribe la dirección en su navegador.
Enviar
La tele no responde. ¿Está Streamlign abierto en ella?
Desactivar
Escribe para buscar o pega un enlace de Kick
Se ha unido un amigo
No hay ninguna sala con este código. Pide a tu amigo que la inicie de nuevo.
No se pudo acceder a la sala. Comprueba la conexión.
Copiar el enlace
Todos en la sala ven el mismo momento. Cualquiera puede reproducir, pausar o saltar para todos.
Unirse
Salir de la sala
Enlace copiado. Tu amigo lo abre con Streamlign.
Código de la sala
Las salas funcionan con el servicio gratuito ntfy.sh. Solo transmite mensajes cifrados sobre el momento que se ve.
Crear una sala
Demasiados cambios en esta sala hoy. Inténtalo más tarde.
Ver con amigos
Estás en la sala {code}
Los avisos no están permitidos para esta aplicación. Permítelos en los ajustes del teléfono.
El teléfono no está en una red doméstica
Subtítulos
Este directo no tiene subtítulos
Kick crea los subtítulos automáticamente a partir de la voz, por eso contienen errores. El árabe hablado aún no se reconoce.
Hacer una captura
Sonido más alto
Volumen hasta el 200 %
{name} te ha mencionado en el chat de {channel}
Avisar cuando alguien me mencione
Un aviso de Windows cuando escriben tu nombre en el chat y tienes otra ventana delante
Directos anteriores
Reintentar
Más opciones
OK: ver · mantener OK: más opciones
Búsquedas recientes
Borrar
Canales, categorías y directos
En directo juntos ahora
Categorías populares
Canales
Nadie a quien sigues está en directo
Sigue canales y aparecerán aquí primero
General
Reproducción
Teléfono y ordenador
Idioma de los directos populares
Abrir el canal
Imagen y chat
Disposición
Buscar un momento
Te perdiste {n} s. Toca aquí para verlos.
Izquierda
Oculto
Automático
Negro
Oscuro
Morado
Blanco
Color personalizado
Verde
Índigo
Azul
Azul cielo
Verde azulado
Esmeralda
Lima
Ámbar
Naranja
Rojo
Rosa
Plata
Insignias
Emoji
Directos abiertos
{n} mensajes por segundo
Probando…
En pausa 10 minutos
Anuncios
Cambio
Kick no entrega el chat ahora mismo. Se reintentará pronto.
Ocultar a {name}
Ocultar los directos desconectados
Llenar toda la pantalla
Los bordes de las imágenes pueden cortarse
Tiene que quedar un directo
{name} no está en directo en este momento
Mensaje eliminado
Expulsado
Suspendido temporalmente
Mostrar mensajes eliminados
Solo {name}
Volver a todos los directos
Informe de reproducción
Queda poca memoria en este dispositivo: solo continúa {name}
Reproducción en pausa: queda muy poca memoria en este dispositivo
`,
it: `
Guarda insieme
Aggiungi due o più canali per vedere quando erano in diretta nello stesso momento. Le registrazioni si guardano direttamente da Kick.
In comune tra chi segui
Visti di recente
fermato a {time}
Continua
Rimuovi
Rimuovi {name}
Nome del canale
Aggiungi un canale per nome
Nessun canale Kick chiamato {name}
Ricerca nelle registrazioni…
Kick non ha registrazioni in cui erano in diretta nello stesso momento.
In diretta nello stesso momento
dalle {a} alle {b}
adesso
insieme per {time}
{m} min
{h} h
{h} h {m} min
Caricamento…
Impossibile caricare questo stream
Preparazione degli stream…
Alcune registrazioni di {names} non sono più su Kick e sono state saltate
Indietro
Trascina per cambiare la larghezza
Posizione
Indietro di 1 minuto
Avanti di 1 minuto
Riproduci
Pausa
Volume
Inizia qui
Mostra l’inizio
Nasconde tutto ciò che precede questo momento. Puoi mostrarlo di nuovo dopo.
Vai al momento
Cerca per immagini
Aggiungi segno
Segni
Allinea con l’audio
Confronta l’audio intorno a questo momento e corregge la differenza
Regola a mano
Chat
Qualità
Velocità
Qualità automatica
Scarica una clip
Schermo intero
Tutti gli audio
Griglia
Uno grande
Solo uno
Chat sotto ogni video
Video al centro, chat ai lati
Chat accanto a ogni video
Posizione della chat
Chat a sinistra
Chat a destra
Chat in basso
Tutte le chat unite
Tutte le chat affiancate
Chat di {name}
Offline, torna tra {time}
Questo stream è finito
Ora reale: {time}
In attesa del caricamento degli stream…
Correzione della sincronia…
In ascolto
Allineamento dell’audio…
Allineati con l’audio
Allineati, ma senza certezza per {names}
Qui non c’è un audio comune chiaro. Gli stream seguono l’ora reale. Riprova quando parlano insieme.
Se uno stream è in ritardo, portalo avanti. Le modifiche sono immediate.
Audio
{n} s
Sposta indietro
Sposta avanti
Segno {n}
Segno aggiunto
Ancora nessun segno. Premi M mentre guardi per aggiungerne uno.
Nome del segno
Elimina
Tempo (ore:minuti:secondi)
Vai
Scrivi un tempo come 1:30, fino a {time}
Clicca un’immagine per avvicinarti, doppio clic per andarci.
Mostra tutto
Da
A
Cartella
Non ancora scelta
Scegli
Scarica
Annulla
Scrivi un inizio e una fine validi, come 1:30
Serve ffmpeg, che non è stato trovato su questo dispositivo.
{n} file, circa {size} GB
Scegli prima una cartella
Download in corso…
Completato: {files}
Scarica una clip di ogni stream
Chiudi
Ascolta {name}
Mostra o nascondi la chat di {name}
Cerca nella chat
Testo più piccolo
Testo più grande
Messaggi più recenti
Scrivi a:
Unisci in un elenco
Separa
Scrivi nella chat di {name}
Tutte le chat
Stream in comune
Guarda con chi era in diretta nello stesso momento
Con {names}
Insieme a {names}
{name} e altri {n}
Clicca per guardarli insieme
Aggiungi
Solo lo stesso gioco
Aggiungi un altro canale o segui i tuoi preferiti per vedere cosa hanno trasmesso nello stesso momento.
Nessuno di quelli che segui era in diretta allora. Aggiungi un altro canale per cercare lì.
In diretta ora
Si possono guardare insieme fino a {n} stream
Multi-vista
Altro
Cerca una categoria
Nessuna categoria trovata
{n} follower
Segui i canali con il cuore o aggiungine uno qui.
Prima accedi a Kick
Non trovato su Kick
Kick ha risposto con l’errore {n}
Questa registrazione non è disponibile. Forse è stata eliminata o è solo per abbonati.
Con Kick non funziona ancora
{name} si è abbonato
{n} mesi
{name} ha regalato {n} abbonamenti
{name} ha riscattato: {what}
{name} ha portato qui {n} spettatori
Connessione persa
Il messaggio non è stato inviato
Qualcosa è andato storto
Almeno due stream devono essere attivi in questo momento
Spazio insufficiente su questo disco
Streamer
Moderatore
Fondatore
Abbonato
Abbonamenti regalati
Verificato
Bot
Lingua
Premi OK per le opzioni
Scegli gli stream da guardare insieme
Scrivi almeno 3 lettere
Area
Solo audio
Torna alla diretta
Chat sopra il video
Picchi della chat
Continua da {time}
Continua a guardare
Veloce
Scorrevole
Commenti scorrevoli
Dall'inizio
Grande
Elenco
Medio
Momenti in cui la chat era più attiva
Clip successiva
Nessun picco evidente in questa chat
Normale
Disattivata
Opacità
Originale
Riproduci / pausa
Riproduci una dopo l'altra
Clip precedente
Qualità e volume
Lettura della chat di tutta la registrazione…
Rivedi gli ultimi secondi
Rivedi {n} s
Salvato: {name}
Salvataggio…
Mostra
Lenta
Piccolo
File più piccolo
Dimensione del testo
Questo canale non conserva le registrazioni delle dirette
Impossibile riprodurre questa clip
Metà superiore
Quarto superiore
Tutta l'immagine
{n}× più attiva
Immagine più nitida
Bilanciato
Forte
La scheda grafica ingrandisce l'immagine e la rende più nitida. Aiuta di più quando la diretta è più piccola dello schermo.
Questo dispositivo è troppo lento per migliorare l'immagine, quindi è stato disattivato
Registra
Ripeti una parte
Guarda più tardi
Rimuovi da Guarda più tardi
Aggiunto a Guarda più tardi
Rimosso da Guarda più tardi
Visto
Pulsanti di salto
Pulsanti di salto: {n} s
{n} min
Indietro di {n} s
Avanti di {n} s
Zoom
Ctrl + rotellina per ingrandire, trascina per spostare
Torna all'immagine intera
Proponi ciò che ho perso
Continua dallo stesso momento
Vai al momento più recente
Dopo un'interruzione
Recupera la diretta con dolcezza
Attivo
Inizia qui
Finisce qui
Smetti di ripetere
Guarda i {n} s persi
Hai perso {n} s. Premi OK per guardarli.
Ferma e salva
Inizia a registrare
Apri la cartella
Il tuo canale viene registrato senza limiti. Degli altri canali si salvano al massimo 3 minuti, perché Kick permette di conservare solo le registrazioni del proprio canale.
OK: ingrandisci, frecce: sposta, Indietro: fine
La riproduzione si ferma tra {n} min
Traduci
Tradotto da MyMemory
Nota su {name}
La vedi solo tu. Resta su questo dispositivo.
Opzioni della chat
Ferma il movimento delle emote
Unisci i messaggi ripetuti
Leggi i messaggi ad alta voce
Si apre nel tuo browser
Aggiungi un messaggio pronto
Messaggi pronti
Parola o nome
Cerca in tutta la chat
Cerca prima
Cerca dopo
Ferma
Parte dal momento attuale. Un'ora di chat richiede circa 4 minuti.
Ancora nessun risultato
Cercato fino a {time}
Il servizio di traduzione ha raggiunto il limite di oggi
I pronostici spendono punti canale, quindi si fanno sulla pagina di Kick.
{a} e {b} sono in diretta insieme
Guarda entrambi
Aprire il link di Kick che hai copiato?
Apri
Avvisami quando due che seguo sono in diretta insieme
Quando il titolo di uno nomina l’altro
Proponi di aprire un link di Kick copiato
Quando torni in Streamlign dopo averlo copiato
Un pulsante nel tuo browser
Copia questo, usalo come indirizzo di un nuovo segnalibro, poi premi il segnalibro su qualsiasi pagina di Kick.
Copia
Copiato
Sposta seguiti e impostazioni da o verso la TV
Sposta seguiti e impostazioni da o verso il computer
Non viene rimosso nulla da nessuna parte.
Sulla TV apri Impostazioni e scegli la stessa voce: mostra un codice. Entrambi devono essere nella stessa rete domestica.
In Streamlign sul computer apri Impostazioni, scegli la stessa voce e scrivi questo codice. Tieni aperto finché non è finito.
Codice della TV
Invia alla TV
Prendi dalla TV
Mostra il codice
Fatto
{n} canali aggiunti
La TV non ha risposto. Controlla il codice e che siano nella stessa rete.
La TV non è in una rete domestica
Avvisi di diretta
Con l’app aperta
Anche con l’app chiusa
Le notifiche non sono consentite per questa app. Consentile nelle impostazioni della TV.
Guarda
Il più forte
Passa da solo alla diretta che alza il volume
Momento condiviso più intenso
Nessun momento è stato intenso in tutte le chat insieme
Momento condiviso {i} di {n}
Lettura delle chat…
Copia un link a questo momento
Link copiato. In Streamlign apre tutte le dirette in questo momento; altrove apre la registrazione su Kick.
Salva come
Un file per ogni diretta
Un solo video, fianco a fianco
Un solo video, uno sopra l’altro
Un video unico può durare fino a {n} minuti
Il video viene creato su questo dispositivo, quindi può richiedere alcuni minuti.
Un solo video, verticale per il telefono
Dirette
Senza chat
Disegno della chat…
Creazione del video…
Scegline almeno uno
Video dei momenti migliori
Durata di ogni momento
Crea il video
Durata totale: {time}
Momenti migliori
Strumento per salvare i video (ffmpeg)
Unisce, taglia e riduce video e clip.
Pronto
Uno strumento gratuito che serve a Streamlign per salvare e unire i video. Arriva da GitHub, dalle versioni indicate da ffmpeg.org.
Scarica ffmpeg ({n} MB)
Download non riuscito. Controlla la connessione e riprova.
Telefono come telecomando
Inquadra con la fotocamera di un telefono sulla stessa rete Wi-Fi, o scrivi l’indirizzo nel suo browser.
Invia
La TV non risponde. Streamlign è aperto sulla TV?
Disattiva
Scrivi per cercare o incolla un link di Kick
Un amico si è unito
Nessuna stanza con questo codice. Chiedi al tuo amico di avviarla di nuovo.
Impossibile raggiungere la stanza. Controlla la connessione.
Copia il link
Tutti nella stanza vedono lo stesso momento. Chiunque può riprodurre, mettere in pausa o saltare per tutti.
Entra
Esci dalla stanza
Link copiato. Il tuo amico lo apre con Streamlign.
Codice della stanza
Le stanze usano il servizio gratuito ntfy.sh. Trasmette solo messaggi cifrati sul momento mostrato.
Crea una stanza
Troppi cambiamenti in questa stanza oggi. Riprova più tardi.
Guarda con gli amici
Sei nella stanza {code}
Le notifiche non sono consentite per questa app. Consentile nelle impostazioni del telefono.
Il telefono non è in una rete domestica
Sottotitoli
Questa diretta non ha sottotitoli
Kick crea i sottotitoli automaticamente dal parlato, quindi contengono errori. L’arabo parlato non è ancora riconosciuto.
Scatta un’immagine
Audio più forte
Volume fino al 200%
{name} ti ha menzionato nella chat di {channel}
Avviso quando qualcuno mi menziona
Un avviso di Windows quando il tuo nome compare in chat e hai davanti un’altra finestra
Dirette passate
Riprova
Altre scelte
OK: guarda · tieni premuto OK: altre scelte
Ricerche recenti
Cancella
Canali, categorie e dirette
In diretta insieme ora
Categorie popolari
Canali
Nessuno di quelli che segui è in diretta
Segui dei canali e appariranno qui per primi
Generali
Riproduzione
Telefono e computer
Lingua delle dirette popolari
Apri il canale
Immagine e chat
Disposizione
Trova un momento
Hai perso {n} s. Tocca qui per vederli.
Sinistra
Nascosta
Automatico
Nero
Scuro
Viola
Bianco
Colore personalizzato
Verde
Indaco
Blu
Celeste
Verde acqua
Smeraldo
Lime
Ambra
Arancione
Rosso
Rosa
Argento
Badge
Emoji
Dirette aperte
{n} messaggi al secondo
Prova in corso…
In pausa per 10 minuti
Pubblicità
Passaggio
Kick non fornisce la chat in questo momento. Nuovo tentativo a breve.
Nascondi {name}
Nascondi le dirette offline
Riempi tutto lo schermo
I bordi delle immagini possono essere tagliati
Deve restare una diretta
{name} è offline in questo momento
Messaggio eliminato
Bannato
Sospeso temporaneamente
Mostra i messaggi eliminati
Solo {name}
Torna a tutte le dirette
Rapporto di riproduzione
Poca memoria rimasta su questo dispositivo: continua solo {name}
Riproduzione in pausa: su questo dispositivo resta troppo poca memoria
`,
'pt-BR': `
Assistir juntos
Adicione dois ou mais canais para ver quando estavam ao vivo ao mesmo tempo. As gravações tocam direto da Kick.
Em comum entre quem você segue
Vistos recentemente
parou em {time}
Continuar
Remover
Remover {name}
Nome do canal
Adicionar um canal pelo nome
Nenhum canal da Kick chamado {name}
Procurando nas gravações…
A Kick não tem gravações em que estavam ao vivo ao mesmo tempo.
Ao vivo ao mesmo tempo
das {a} às {b}
agora
juntos por {time}
{m} min
{h} h
{h} h {m} min
Carregando…
Não foi possível carregar esta live
Preparando as lives…
Algumas gravações de {names} não estão mais na Kick e foram puladas
Voltar
Arraste para mudar a largura
Posição
Voltar 1 minuto
Avançar 1 minuto
Reproduzir
Pausar
Volume
Começar aqui
Mostrar o início
Oculta tudo antes deste momento. Você pode mostrar de novo depois.
Ir para um momento
Procurar por imagens
Adicionar marca
Marcas
Alinhar pelo som
Compara o som em torno deste momento e corrige a diferença
Ajustar à mão
Chat
Qualidade
Velocidade
Qualidade automática
Baixar um clipe
Tela cheia
Todos os sons
Grade
Um grande
Só um
Chat embaixo de cada vídeo
Vídeos no meio, chats nos lados
Chat ao lado de cada vídeo
Posição do chat
Chat à esquerda
Chat à direita
Chat embaixo
Todos os chats juntos
Todos os chats lado a lado
Chat de {name}
Offline, volta em {time}
Esta live terminou
Hora real: {time}
Esperando as lives carregarem…
Corrigindo a sincronia…
Ouvindo
Alinhando o som…
Alinhadas pelo som
Alinhadas, mas sem certeza sobre {names}
Não há um som comum claro aqui. As lives seguem a hora real. Tente quando eles falarem juntos.
Se uma live estiver atrasada, adiante-a. As mudanças aparecem na hora.
Som
{n} s
Atrasar
Adiantar
Marca {n}
Marca adicionada
Ainda não há marcas. Aperte M enquanto assiste para adicionar uma.
Nome da marca
Excluir
Tempo (horas:minutos:segundos)
Ir
Escreva um tempo como 1:30, até {time}
Clique em uma imagem para ver de perto e clique duas vezes para ir até lá.
Mostrar tudo
De
Até
Pasta
Ainda não escolhida
Escolher
Baixar
Cancelar
Escreva um início e um fim válidos, como 1:30
Isto precisa do ffmpeg, que não foi encontrado neste aparelho.
{n} arquivos, cerca de {size} GB
Escolha uma pasta primeiro
Baixando…
Concluído: {files}
Baixar um clipe de cada live
Fechar
Ouvir {name}
Mostrar ou ocultar o chat de {name}
Pesquisar no chat
Texto menor
Texto maior
Mensagens mais novas
Escrever para:
Juntar em uma lista
Separar
Escrever no chat de {name}
Todos os chats
Lives em comum
Assistir com quem estava ao vivo ao mesmo tempo
Com {names}
Ao mesmo tempo que {names}
{name} e mais {n}
Clique para assistir juntos
Adicionar
Só o mesmo jogo
Adicione outro canal ou siga seus favoritos para ver o que transmitiram ao mesmo tempo.
Ninguém que você segue estava ao vivo nesse horário. Adicione outro canal para procurar nele.
Ao vivo agora
Até {n} lives podem ser assistidas juntas
Multi-tela
Mais
Procurar uma categoria
Nenhuma categoria encontrada
{n} seguidores
Siga canais com o coração ou adicione um aqui.
Entre na Kick primeiro
Não encontrado na Kick
A Kick respondeu com o erro {n}
Esta gravação não está disponível. Pode ter sido excluída ou ser só para inscritos.
Isto ainda não funciona com a Kick
{name} se inscreveu
{n} meses
{name} deu {n} inscrições de presente
{name} resgatou: {what}
{name} trouxe {n} espectadores
Conexão perdida
A mensagem não foi enviada
Algo deu errado
Pelo menos duas lives precisam estar no ar neste momento
Não há espaço suficiente neste disco
Streamer
Moderador
Fundador
Inscrito
Inscrições de presente
Verificado
Bot
Idioma
Aperte OK para opções
Escolha lives para assistir juntas
Digite pelo menos 3 letras
Área
Somente áudio
Voltar ao vivo
Chat sobre o vídeo
Picos do chat
Continuar de {time}
Continuar assistindo
Rápida
Em movimento
Comentários em movimento
Desde o início
Grande
Lista
Médio
Momentos em que o chat esteve mais ativo
Próximo clipe
Nenhum pico claro neste chat
Normal
Desligado
Opacidade
Original
Reproduzir / pausar
Reproduzir em sequência
Clipe anterior
Qualidade e volume
Lendo o chat da gravação inteira…
Rever os últimos segundos
Rever {n} s
Salvo: {name}
Salvando…
Mostrar
Lenta
Pequeno
Arquivo menor
Tamanho do texto
Este canal não guarda gravações das transmissões
Não foi possível reproduzir este clipe
Metade superior
Quarto superior
Imagem inteira
{n}× mais ativo
Imagem mais nítida
Equilibrado
Forte
A placa de vídeo amplia a imagem e a deixa mais nítida. Ajuda mais quando a transmissão é menor que a tela.
Este dispositivo é lento demais para melhorar a imagem, então o recurso foi desligado
Gravar
Repetir uma parte
Assistir mais tarde
Remover de Assistir mais tarde
Adicionado a Assistir mais tarde
Removido de Assistir mais tarde
Assistido
Botões de salto
Botões de salto: {n} s
{n} min
Voltar {n} s
Avançar {n} s
Zoom
Ctrl + roda para ampliar, arraste para mover
Voltar à imagem inteira
Oferecer o que perdi
Continuar do mesmo momento
Ir para o momento mais recente
Depois de um travamento
Alcançar o ao vivo suavemente
Ligado
Começa aqui
Termina aqui
Parar de repetir
Ver os {n} s que você perdeu
Você perdeu {n} s. Aperte OK para ver.
Parar e salvar
Começar a gravar
Abrir a pasta
Seu próprio canal é gravado sem limite. De outros canais são salvos até 3 minutos, porque o Kick só permite guardar gravações do próprio canal.
OK: ampliar, setas: mover, Voltar: concluir
A reprodução para em {n} min
Traduzir
Traduzido por MyMemory
Nota sobre {name}
Só você vê. Fica neste dispositivo.
Opções do chat
Parar o movimento dos emotes
Juntar mensagens repetidas
Ler as mensagens em voz alta
Abre no seu navegador
Adicionar uma mensagem pronta
Mensagens prontas
Palavra ou nome
Buscar em todo o chat
Buscar antes
Buscar depois
Parar
Começa no momento atual. Uma hora de chat leva cerca de 4 minutos.
Nada encontrado ainda
Buscado até {time}
O serviço de tradução atingiu o limite de hoje
Os palpites gastam pontos do canal, por isso são feitos na página da Kick.
{a} e {b} estão ao vivo juntos
Assistir aos dois
Abrir o link do Kick que você copiou?
Abrir
Avisar quando dois que sigo estiverem ao vivo juntos
Quando o título de um cita o outro
Oferecer abrir um link do Kick copiado
Quando você volta ao Streamlign depois de copiar
Um botão no seu navegador
Copie isto, use como endereço de um novo favorito e clique nesse favorito em qualquer página do Kick.
Copiar
Copiado
Mover seguidos e configurações de ou para a TV
Mover seguidos e configurações de ou para o computador
Nada é removido em nenhum dos lados.
Na TV abra Configurações e escolha a mesma opção: ela mostra um código. Os dois precisam estar na mesma rede doméstica.
No Streamlign do computador abra Configurações, escolha a mesma opção e digite este código. Deixe isto aberto até terminar.
Código da TV
Enviar para a TV
Trazer da TV
Mostrar o código
Concluído
{n} canais adicionados
A TV não respondeu. Verifique o código e se os dois estão na mesma rede.
A TV não está em uma rede doméstica
Avisos de ao vivo
Com o app aberto
Também com o app fechado
As notificações não são permitidas para este app. Permita nas configurações da TV.
Assistir
Mais alto
Vai sozinho para a live que ficar mais alta
Momento em comum mais forte
Nenhum momento foi forte em todos os chats ao mesmo tempo
Momento em comum {i} de {n}
Lendo os chats…
Copiar um link para este momento
Link copiado. No Streamlign ele abre todas as lives neste momento; em outro lugar, abre a gravação na Kick.
Salvar como
Um arquivo para cada live
Um só vídeo, lado a lado
Um só vídeo, um acima do outro
Um vídeo único pode ter até {n} minutos
O vídeo é criado neste dispositivo, então pode levar alguns minutos.
Um só vídeo, vertical para celular
Lives
Sem chat
Desenhando o chat…
Criando o vídeo…
Escolha pelo menos um
Vídeo dos melhores momentos
Duração de cada momento
Criar o vídeo
Duração total: {time}
Melhores momentos
Ferramenta para salvar vídeos (ffmpeg)
Junta, corta e reduz vídeos e clipes.
Pronto
Uma ferramenta gratuita que o Streamlign precisa para salvar e juntar vídeos. Ela vem do GitHub, das versões indicadas pelo ffmpeg.org.
Baixar ffmpeg ({n} MB)
O download falhou. Verifique a conexão e tente de novo.
Celular como controle remoto
Escaneie com a câmera de um celular na mesma rede Wi-Fi ou digite o endereço no navegador dele.
Enviar
A TV não responde. O Streamlign está aberto nela?
Desativar
Digite para buscar ou cole um link do Kick
Um amigo entrou
Nenhuma sala com este código. Peça ao seu amigo para iniciá-la de novo.
Não foi possível acessar a sala. Verifique a conexão.
Copiar o link
Todos na sala veem o mesmo momento. Qualquer pessoa pode reproduzir, pausar ou pular para todos.
Entrar
Sair da sala
Link copiado. Seu amigo abre com o Streamlign.
Código da sala
As salas funcionam pelo serviço gratuito ntfy.sh. Ele só repassa mensagens criptografadas sobre o momento exibido.
Criar uma sala
Mudanças demais nesta sala hoje. Tente mais tarde.
Assistir com amigos
Você está na sala {code}
As notificações não são permitidas para este app. Permita nas configurações do celular.
O celular não está em uma rede doméstica
Legendas
Esta live não tem legendas
O Kick cria as legendas automaticamente a partir da fala, por isso elas têm erros. A fala em árabe ainda não é reconhecida.
Capturar imagem
Som mais alto
Volume até 200%
{name} mencionou você no chat de {channel}
Avisar quando alguém me mencionar
Um aviso do Windows quando seu nome é escrito no chat e outra janela está na frente
Transmissões anteriores
Tentar de novo
Mais opções
OK: assistir · segurar OK: mais opções
Buscas recentes
Limpar
Canais, categorias e transmissões
Ao vivo juntos agora
Categorias populares
Canais
Ninguém que você segue está ao vivo agora
Siga canais e eles aparecerão aqui primeiro
Geral
Reprodução
Celular e computador
Idioma das transmissões populares
Abrir o canal
Imagem e chat
Disposição
Encontrar um momento
Você perdeu {n} s. Toque aqui para ver.
Esquerda
Oculto
Automático
Preto
Escuro
Roxo
Branco
Cor personalizada
Verde
Índigo
Azul
Azul-celeste
Verde-azulado
Esmeralda
Limão
Âmbar
Laranja
Vermelho
Rosa
Prata
Emblemas
Emoji
Lives abertas
{n} mensagens por segundo
Testando…
Em pausa por 10 minutos
Anúncios
Troca
O Kick não está enviando o chat agora. Nova tentativa em breve.
Ocultar {name}
Ocultar lives que estão offline
Preencher a tela inteira
As bordas das imagens podem ser cortadas
Uma live precisa ficar
{name} está offline neste momento
Mensagem apagada
Banido
Suspenso temporariamente
Mostrar mensagens apagadas
Só {name}
Voltar a todas as lives
Relatório de reprodução
Pouca memória livre neste aparelho: só {name} continua
Reprodução pausada: há muito pouca memória livre neste aparelho
`,
ru: `
Смотреть вместе
Добавьте два или более каналов, чтобы увидеть, когда они были в эфире одновременно. Записи идут прямо с Kick.
Общее у тех, на кого вы подписаны
Недавно просмотренные
остановлено на {time}
Продолжить
Убрать
Убрать {name}
Название канала
Добавить канал по имени
На Kick нет канала {name}
Ищу в записях…
На Kick нет записей, где они были в эфире одновременно.
В эфире одновременно
с {a} до {b}
сейчас
вместе {time}
{m} мин
{h} ч
{h} ч {m} мин
Загрузка…
Не удалось загрузить этот стрим
Подготовка стримов…
Некоторых записей {names} больше нет на Kick, они пропущены
Назад
Потяните, чтобы изменить ширину
Позиция
На минуту назад
На минуту вперёд
Воспроизвести
Пауза
Громкость
Начать отсюда
Показать начало
Скрывает всё до этого момента. Позже можно показать снова.
Перейти ко времени
Поиск по кадрам
Добавить метку
Метки
Совместить по звуку
Сравнивает звук около этого момента и исправляет разницу
Настроить вручную
Чат
Качество
Скорость
Автоматическое качество
Скачать отрывок
Во весь экран
Все звуки
Сетка
Один большой
Только один
Чат под каждым видео
Видео в центре, чаты по бокам
Чат рядом с каждым видео
Место чата
Чат слева
Чат справа
Чат снизу
Все чаты в одном
Все чаты рядом
Чат {name}
Не в эфире, вернётся через {time}
Этот стрим закончился
Настоящее время: {time}
Жду загрузки стримов…
Исправляю синхронизацию…
Звучит
Совмещаю звук…
Совмещено по звуку
Совмещено, но без уверенности насчёт {names}
Здесь нет чёткого общего звука. Стримы идут по настоящему времени. Попробуйте там, где они говорят вместе.
Если стрим отстаёт, сдвиньте его вперёд. Изменения видны сразу.
Звук
{n} с
Сдвинуть назад
Сдвинуть вперёд
Метка {n}
Метка добавлена
Меток пока нет. Нажмите M во время просмотра, чтобы добавить.
Название метки
Удалить
Время (часы:минуты:секунды)
Перейти
Введите время, например 1:30, не больше {time}
Нажмите на кадр, чтобы приблизить, дважды — чтобы перейти к нему.
Показать всё
От
До
Папка
Ещё не выбрана
Выбрать
Скачать
Отмена
Введите правильные начало и конец, например 1:30
Для этого нужен ffmpeg, он не найден на этом устройстве.
Файлов: {n}, около {size} ГБ
Сначала выберите папку
Скачивание…
Готово: {files}
Скачать отрывок каждого стрима
Закрыть
Слушать {name}
Показать или скрыть чат {name}
Поиск в чате
Мельче текст
Крупнее текст
Новые сообщения
Писать в:
Объединить в один список
Разделить
Написать в чат {name}
Все чаты
Общие стримы
Смотреть с теми, кто был в эфире одновременно
С {names}
Одновременно с {names}
{name} и ещё {n}
Нажмите, чтобы смотреть вместе
Добавить
Только та же игра
Добавьте ещё канал или подпишитесь на любимые, чтобы увидеть, что они вели одновременно.
Никто из ваших подписок не был в эфире в это время. Добавьте другой канал.
Сейчас в эфире
Вместе можно смотреть до {n} стримов
Мультипросмотр
Ещё
Найти категорию
Категория не найдена
Подписчиков: {n}
Подписывайтесь на каналы сердечком или добавьте канал здесь.
Сначала войдите в Kick
Не найдено на Kick
Kick ответил ошибкой {n}
Эта запись недоступна. Возможно, она удалена или только для платных подписчиков.
Это пока не работает с Kick
{name} оформил подписку
Месяцев: {n}
{name} подарил подписок: {n}
{name} использовал: {what}
{name} привёл сюда зрителей: {n}
Соединение потеряно
Сообщение не отправлено
Что-то пошло не так
В этот момент должны идти хотя бы два стрима
Недостаточно места на этом диске
Стример
Модератор
Основатель
Подписчик
Подаренные подписки
Подтверждён
Бот
Язык
Нажмите OK для настроек
Выберите стримы для совместного просмотра
Введите не менее 3 букв
Область
Только звук
Вернуться в эфир
Чат поверх видео
Пики чата
Продолжить с {time}
Продолжить просмотр
Быстро
Бегущий
Бегущие комментарии
С начала
Крупный
Список
Средний
Моменты, когда чат был активнее всего
Следующий клип
В этом чате нет явных пиков
Обычная
Выкл.
Непрозрачность
Оригинал
Воспроизведение / пауза
Воспроизводить подряд
Предыдущий клип
Качество и громкость
Чтение чата всей записи…
Повторить последние секунды
Повтор {n} с
Сохранено: {name}
Сохранение…
Показывать
Медленно
Мелкий
Файл поменьше
Размер текста
Этот канал не хранит записи своих трансляций
Не удалось воспроизвести этот клип
Верхняя половина
Верхняя четверть
Весь кадр
Активнее в {n} раза
Более чёткая картинка
Сбалансированно
Сильно
Видеокарта увеличивает картинку и делает её чётче. Заметнее всего, когда разрешение трансляции ниже, чем у экрана.
Это устройство слишком медленное для улучшения картинки, поэтому функция выключена
Запись
Повторять отрывок
Посмотреть позже
Убрать из «Посмотреть позже»
Добавлено в «Посмотреть позже»
Убрано из «Посмотреть позже»
Просмотрено
Кнопки перемотки
Кнопки перемотки: {n} с
{n} мин
Назад на {n} с
Вперёд на {n} с
Масштаб
Ctrl + колесо — масштаб, перетаскивание — сдвиг
Вернуть всю картинку
Предложить пропущенное
Продолжить с того же момента
Перейти к самому новому моменту
После зависания
Плавно догонять эфир
Вкл.
Начать здесь
Закончить здесь
Прекратить повтор
Посмотреть пропущенные {n} с
Вы пропустили {n} с. Нажмите OK, чтобы посмотреть.
Остановить и сохранить
Начать запись
Открыть папку
Ваш канал записывается без ограничений. С других каналов сохраняется до 3 минут, потому что Kick разрешает хранить записи только своего канала.
OK: крупнее, стрелки: сдвиг, Назад: готово
Воспроизведение остановится через {n} мин
Перевести
Перевод: MyMemory
Заметка о {name}
Её видите только вы. Она остаётся на этом устройстве.
Настройки чата
Остановить движение эмоутов
Объединять повторы сообщений
Читать сообщения вслух
Откроется в вашем браузере
Добавить готовое сообщение
Готовые сообщения
Слово или имя
Поиск по всему чату
Искать раньше
Искать позже
Остановить
Поиск начинается с текущего момента. Час чата занимает около 4 минут.
Пока ничего не найдено
Просмотрено до {time}
Сервис перевода исчерпал дневной лимит
Прогнозы тратят баллы канала, поэтому их делают на странице Kick.
{a} и {b} вместе в эфире
Смотреть обоих
Открыть скопированную ссылку Kick?
Открыть
Сообщать, когда двое из отслеживаемых вместе в эфире
Когда в названии одного упомянут другой
Предлагать открыть скопированную ссылку Kick
Когда вы возвращаетесь в Streamlign после копирования
Кнопка в браузере
Скопируйте это, сделайте адресом новой закладки и нажмите эту закладку на любой странице Kick.
Копировать
Скопировано
Перенести подписки и настройки на телевизор или с него
Перенести подписки и настройки на компьютер или с него
Ни на одном устройстве ничего не удаляется.
На телевизоре откройте настройки и выберите тот же пункт: он покажет код. Оба устройства должны быть в одной домашней сети.
В Streamlign на компьютере откройте настройки, выберите тот же пункт и введите этот код. Не закрывайте это окно до завершения.
Код с телевизора
Отправить на телевизор
Взять с телевизора
Показать код
Готово
Добавлено каналов: {n}
Телевизор не ответил. Проверьте код и что оба устройства в одной сети.
Телевизор не в домашней сети
Оповещения об эфире
Пока приложение открыто
И когда приложение закрыто
Уведомления для этого приложения запрещены. Разрешите их в настройках телевизора.
Смотреть
Самый громкий
Сам переходит к трансляции, где стало громко
Самый яркий общий момент
Не нашлось момента, яркого сразу во всех чатах
Общий момент {i} из {n}
Чтение чатов…
Скопировать ссылку на этот момент
Ссылка скопирована. В Streamlign она открывает все трансляции на этом моменте, в других местах — запись на Kick.
Сохранить как
Отдельный файл для каждой трансляции
Одно видео, рядом
Одно видео, друг над другом
Общее видео может длиться до {n} мин.
Видео создаётся на этом устройстве, это может занять несколько минут.
Одно видео, вертикальное для телефона
Трансляции
Без чата
Отрисовка чата…
Создание видео…
Выберите хотя бы одно
Видео лучших моментов
Длина каждого момента
Создать видео
Общая длина: {time}
Лучшие моменты
Инструмент для сохранения видео (ffmpeg)
Соединяет, обрезает и уменьшает видео и клипы.
Готово
Бесплатный инструмент, который нужен Streamlign для сохранения и соединения видео. Загружается с GitHub, из сборок, на которые ссылается ffmpeg.org.
Загрузить ffmpeg ({n} МБ)
Не удалось загрузить. Проверьте подключение и повторите попытку.
Телефон как пульт
Наведите камеру телефона в той же сети Wi-Fi или введите адрес в его браузере.
Отправить
Телевизор не отвечает. Streamlign открыт на нём?
Выключить
Введите текст для поиска или вставьте ссылку Kick
Друг присоединился
Комнаты с таким кодом нет. Попросите друга создать её заново.
Не удалось связаться с комнатой. Проверьте подключение.
Скопировать ссылку
Все в комнате видят один и тот же момент. Любой может включить, остановить или перемотать для всех.
Войти
Выйти из комнаты
Ссылка скопирована. Друг откроет её в Streamlign.
Код комнаты
Комнаты работают через бесплатный сервис ntfy.sh. Он передаёт только зашифрованные сообщения о показываемом моменте.
Создать комнату
Сегодня в этой комнате слишком много изменений. Попробуйте позже.
Смотреть с друзьями
Вы в комнате {code}
Уведомления для этого приложения запрещены. Разрешите их в настройках телефона.
Телефон не в домашней сети
Субтитры
У этой трансляции нет субтитров
Kick создаёт субтитры автоматически по речи, поэтому в них есть ошибки. Арабская речь пока не распознаётся.
Сделать снимок
Громче
Громкость до 200 %
{name} упоминает вас в чате {channel}
Уведомлять, когда меня упоминают
Уведомление Windows, когда ваше имя пишут в чате, а впереди открыто другое окно
Прошедшие трансляции
Повторить
Другие действия
OK: смотреть · удерживать OK: другие действия
Недавние запросы
Очистить
Каналы, категории и трансляции
Сейчас в эфире вместе
Популярные категории
Каналы
Никто из ваших подписок сейчас не в эфире
Подпишитесь на каналы, и они появятся здесь первыми
Общие
Воспроизведение
Телефон и компьютер
Язык популярных трансляций
Открыть канал
Изображение и чат
Расположение
Найти момент
Вы пропустили {n} с. Коснитесь здесь, чтобы посмотреть.
Слева
Скрыт
Автоматически
Чёрный
Тёмный
Фиолетовый
Белый
Свой цвет
Зелёный
Индиго
Синий
Голубой
Бирюзовый
Изумрудный
Лаймовый
Янтарный
Оранжевый
Красный
Розовый
Серебристый
Значки
Эмодзи
Открытые трансляции
{n} сообщ. в секунду
Проверка…
Пауза на 10 минут
Реклама
Переключение
Kick сейчас не отдаёт чат. Скоро попробуем снова.
Скрыть {name}
Скрывать трансляции не в эфире
Заполнить весь экран
Края изображений могут быть обрезаны
Одна трансляция должна остаться
{name} сейчас не в эфире
Сообщение удалено
Забанен
Временно заблокирован
Показывать удалённые сообщения
Только {name}
Назад ко всем трансляциям
Отчёт о воспроизведении
На устройстве мало памяти: продолжается только {name}
Воспроизведение приостановлено: на устройстве слишком мало памяти
`,
pl: `
Oglądaj razem
Dodaj dwa lub więcej kanałów, aby zobaczyć, kiedy nadawały jednocześnie. Nagrania odtwarzane są prosto z Kick.
Wspólne u obserwowanych
Ostatnio oglądane
zatrzymano na {time}
Kontynuuj
Usuń
Usuń {name}
Nazwa kanału
Dodaj kanał po nazwie
Na Kick nie ma kanału {name}
Przeszukuję nagrania…
Kick nie ma nagrań, w których nadawali jednocześnie.
Na żywo jednocześnie
od {a} do {b}
teraz
razem przez {time}
{m} min
{h} godz.
{h} godz. {m} min
Wczytywanie…
Nie udało się wczytać tej transmisji
Przygotowuję transmisje…
Niektórych nagrań {names} nie ma już na Kick, więc je pominięto
Wstecz
Przeciągnij, aby zmienić szerokość
Pozycja
Minutę wstecz
Minutę naprzód
Odtwórz
Pauza
Głośność
Zacznij tutaj
Pokaż początek
Ukrywa wszystko przed tą chwilą. Później możesz to znów pokazać.
Przejdź do czasu
Szukaj po obrazach
Dodaj znacznik
Znaczniki
Dopasuj dźwiękiem
Porównuje dźwięk wokół tej chwili i poprawia różnicę
Ustaw ręcznie
Czat
Jakość
Prędkość
Automatyczna jakość
Pobierz klip
Pełny ekran
Wszystkie dźwięki
Siatka
Jeden duży
Tylko jeden
Czat pod każdym filmem
Filmy na środku, czaty po bokach
Czat obok każdego filmu
Położenie czatu
Czat po lewej
Czat po prawej
Czat na dole
Wszystkie czaty razem
Wszystkie czaty obok siebie
Czat {name}
Offline, wróci za {time}
Ta transmisja się skończyła
Prawdziwy czas: {time}
Czekam na wczytanie transmisji…
Poprawiam synchronizację…
Słychać
Dopasowuję dźwięk…
Dopasowano dźwiękiem
Dopasowano, ale bez pewności co do {names}
Nie ma tu wyraźnego wspólnego dźwięku. Transmisje idą według prawdziwego czasu. Spróbuj tam, gdzie rozmawiają.
Jeśli transmisja się spóźnia, przesuń ją naprzód. Zmiany widać od razu.
Dźwięk
{n} s
Przesuń wstecz
Przesuń naprzód
Znacznik {n}
Dodano znacznik
Nie ma jeszcze znaczników. Naciśnij M podczas oglądania, aby dodać.
Nazwa znacznika
Usuń
Czas (godziny:minuty:sekundy)
Przejdź
Wpisz czas, np. 1:30, najwyżej {time}
Kliknij obraz, aby przybliżyć, kliknij dwukrotnie, aby tam przejść.
Pokaż wszystko
Od
Do
Folder
Jeszcze nie wybrano
Wybierz
Pobierz
Anuluj
Wpisz poprawny początek i koniec, np. 1:30
To wymaga ffmpeg, którego nie ma na tym urządzeniu.
Pliki: {n}, około {size} GB
Najpierw wybierz folder
Pobieranie…
Gotowe: {files}
Pobierz klip z każdej transmisji
Zamknij
Słuchaj {name}
Pokaż lub ukryj czat {name}
Szukaj w czacie
Mniejszy tekst
Większy tekst
Najnowsze wiadomości
Pisz do:
Połącz w jedną listę
Rozdziel
Napisz na czacie {name}
Wszystkie czaty
Wspólne transmisje
Oglądaj z tymi, którzy nadawali jednocześnie
Z {names}
Jednocześnie z {names}
{name} i jeszcze {n}
Kliknij, aby oglądać ich razem
Dodaj
Tylko ta sama gra
Dodaj inny kanał lub obserwuj ulubione, aby zobaczyć, co nadawali jednocześnie.
Nikt z obserwowanych nie nadawał w tym czasie. Dodaj inny kanał.
Teraz na żywo
Razem można oglądać do {n} transmisji
Wiele naraz
Więcej
Znajdź kategorię
Nie znaleziono kategorii
Obserwujący: {n}
Obserwuj kanały sercem lub dodaj kanał tutaj.
Najpierw zaloguj się do Kick
Nie znaleziono na Kick
Kick odpowiedział błędem {n}
To nagranie jest niedostępne. Mogło zostać usunięte lub jest tylko dla subskrybentów.
To jeszcze nie działa z Kick
{name} zasubskrybował
Miesiące: {n}
{name} podarował subskrypcje: {n}
{name} wymienił: {what}
{name} przyprowadził widzów: {n}
Utracono połączenie
Wiadomość nie została wysłana
Coś poszło nie tak
W tej chwili muszą trwać co najmniej dwie transmisje
Za mało miejsca na tym dysku
Streamer
Moderator
Założyciel
Subskrybent
Podarowane subskrypcje
Zweryfikowany
Bot
Język
Naciśnij OK, aby zobaczyć opcje
Wybierz transmisje do wspólnego oglądania
Wpisz co najmniej 3 litery
Obszar
Tylko dźwięk
Wróć na żywo
Czat na obrazie
Szczyty czatu
Kontynuuj od {time}
Oglądaj dalej
Szybko
Płynący
Płynące komentarze
Od początku
Duży
Lista
Średni
Momenty największej aktywności czatu
Następny klip
Brak wyraźnych szczytów w tym czacie
Normalnie
Wył.
Krycie
Oryginał
Odtwórz / wstrzymaj
Odtwarzaj po kolei
Poprzedni klip
Jakość i głośność
Czytanie czatu całego nagrania…
Powtórz ostatnie sekundy
Powtórz {n} s
Zapisano: {name}
Zapisywanie…
Pokaż
Wolno
Mały
Mniejszy plik
Rozmiar tekstu
Ten kanał nie przechowuje nagrań transmisji
Nie udało się odtworzyć tego klipu
Górna połowa
Górna ćwiartka
Cały obraz
{n}× aktywniejszy
Wyraźniejszy obraz
Zrównoważony
Mocny
Karta graficzna powiększa i wyostrza obraz. Pomaga najbardziej, gdy transmisja jest mniejsza niż ekran.
To urządzenie jest zbyt wolne, aby poprawić obraz, więc funkcja została wyłączona
Nagraj
Powtarzaj fragment
Do obejrzenia
Usuń z Do obejrzenia
Dodano do Do obejrzenia
Usunięto z Do obejrzenia
Obejrzane
Przyciski przeskoku
Przyciski przeskoku: {n} s
{n} min
Cofnij o {n} s
Do przodu o {n} s
Powiększenie
Ctrl + kółko powiększa, przeciąganie przesuwa
Wróć do całego obrazu
Zaproponuj to, co mnie ominęło
Kontynuuj od tego samego momentu
Przejdź do najnowszego momentu
Po zacięciu
Łagodnie doganiaj transmisję
Wł.
Zaczyna się tutaj
Kończy się tutaj
Przestań powtarzać
Obejrzyj pominięte {n} s
Ominęło Cię {n} s. Naciśnij OK, aby obejrzeć.
Zatrzymaj i zapisz
Zacznij nagrywać
Otwórz folder
Twój kanał jest nagrywany bez ograniczeń. Z innych kanałów zapisywane są najwyżej 3 minuty, ponieważ Kick pozwala przechowywać nagrania tylko własnego kanału.
OK: większe, strzałki: przesuń, Wstecz: gotowe
Odtwarzanie zatrzyma się za {n} min
Przetłumacz
Przetłumaczone przez MyMemory
Notatka o {name}
Widzisz ją tylko ty. Zostaje na tym urządzeniu.
Opcje czatu
Zatrzymaj ruch emotek
Łącz powtórzone wiadomości
Czytaj wiadomości na głos
Otwiera się w twojej przeglądarce
Dodaj gotową wiadomość
Gotowe wiadomości
Słowo lub nazwa
Szukaj w całym czacie
Szukaj wcześniej
Szukaj później
Zatrzymaj
Zaczyna od obecnej chwili. Godzina czatu zajmuje około 4 minut.
Na razie nic nie znaleziono
Przeszukano do {time}
Usługa tłumaczenia wyczerpała dzisiejszy limit
Przewidywania kosztują punkty kanału, dlatego robi się je na stronie Kick.
{a} i {b} są razem na żywo
Oglądaj oba
Otworzyć skopiowany link Kick?
Otwórz
Powiadom, gdy dwa obserwowane kanały są razem na żywo
Gdy tytuł jednego wymienia drugi
Proponuj otwarcie skopiowanego linku Kick
Gdy wrócisz do Streamlign po skopiowaniu
Przycisk w przeglądarce
Skopiuj to, ustaw jako adres nowej zakładki, a potem kliknij tę zakładkę na dowolnej stronie Kick.
Kopiuj
Skopiowano
Przenieś obserwowane i ustawienia na telewizor lub z niego
Przenieś obserwowane i ustawienia na komputer lub z niego
Po żadnej stronie nic nie jest usuwane.
Na telewizorze otwórz Ustawienia i wybierz tę samą pozycję: pokaże kod. Oba urządzenia muszą być w tej samej sieci domowej.
W Streamlign na komputerze otwórz Ustawienia, wybierz tę samą pozycję i wpisz ten kod. Nie zamykaj tego, dopóki się nie skończy.
Kod z telewizora
Wyślij na telewizor
Pobierz z telewizora
Pokaż kod
Gotowe
Dodane kanały: {n}
Telewizor nie odpowiedział. Sprawdź kod i czy oba są w tej samej sieci.
Telewizor nie jest w sieci domowej
Powiadomienia o transmisjach
Gdy aplikacja jest otwarta
Także gdy aplikacja jest zamknięta
Powiadomienia nie są dozwolone dla tej aplikacji. Zezwól na nie w ustawieniach telewizora.
Oglądaj
Najgłośniejszy
Sam przechodzi do transmisji, która robi się głośna
Najmocniejszy wspólny moment
Żaden moment nie był mocny na wszystkich czatach naraz
Wspólny moment {i} z {n}
Czytanie czatów…
Kopiuj link do tego momentu
Link skopiowany. W Streamlign otwiera wszystkie transmisje w tym momencie, gdzie indziej otwiera nagranie na Kick.
Zapisz jako
Osobny plik dla każdej transmisji
Jeden film, obok siebie
Jeden film, jeden nad drugim
Wspólny film może trwać do {n} minut
Film powstaje na tym urządzeniu, więc może to potrwać kilka minut.
Jeden film, pionowy na telefon
Transmisje
Bez czatu
Rysowanie czatu…
Tworzenie filmu…
Wybierz co najmniej jeden
Film z najlepszych momentów
Długość każdego momentu
Utwórz film
Łączna długość: {time}
Najlepsze momenty
Narzędzie do zapisywania filmów (ffmpeg)
Łączy, przycina i zmniejsza filmy i klipy.
Gotowe
Darmowe narzędzie, którego Streamlign potrzebuje do zapisywania i łączenia filmów. Pochodzi z GitHuba, z wersji wskazanych przez ffmpeg.org.
Pobierz ffmpeg ({n} MB)
Pobieranie nie powiodło się. Sprawdź połączenie i spróbuj ponownie.
Telefon jako pilot
Zeskanuj aparatem telefonu w tej samej sieci Wi-Fi albo wpisz adres w jego przeglądarce.
Wyślij
Telewizor nie odpowiada. Czy Streamlign jest na nim otwarty?
Wyłącz
Wpisz, aby szukać, lub wklej link Kick
Dołączył znajomy
Nie ma pokoju z tym kodem. Poproś znajomego, by uruchomił go ponownie.
Nie udało się połączyć z pokojem. Sprawdź połączenie.
Kopiuj link
Wszyscy w pokoju widzą ten sam moment. Każdy może odtwarzać, wstrzymywać i przewijać dla wszystkich.
Dołącz
Opuść pokój
Link skopiowany. Znajomy otworzy go w Streamlign.
Kod pokoju
Pokoje działają przez darmową usługę ntfy.sh. Przekazuje ona tylko zaszyfrowane wiadomości o oglądanym momencie.
Utwórz pokój
Za dużo zmian w tym pokoju dzisiaj. Spróbuj później.
Oglądaj ze znajomymi
Jesteś w pokoju {code}
Powiadomienia są niedozwolone dla tej aplikacji. Zezwól na nie w ustawieniach telefonu.
Telefon nie jest w sieci domowej
Napisy
Ta transmisja nie ma napisów
Kick tworzy napisy automatycznie na podstawie mowy, więc zawierają błędy. Mowa arabska nie jest jeszcze rozpoznawana.
Zrób zrzut obrazu
Głośniejszy dźwięk
Głośność do 200%
{name} wspomina o tobie na czacie {channel}
Powiadamiaj, gdy ktoś o mnie wspomni
Powiadomienie Windows, gdy twoje imię pojawi się na czacie, a na wierzchu jest inne okno
Poprzednie transmisje
Spróbuj ponownie
Więcej opcji
OK: oglądaj · przytrzymaj OK: więcej opcji
Ostatnie wyszukiwania
Wyczyść
Kanały, kategorie i transmisje
Teraz razem na żywo
Popularne kategorie
Kanały
Nikt z obserwowanych nie nadaje teraz na żywo
Obserwuj kanały, a pojawią się tu jako pierwsze
Ogólne
Odtwarzanie
Telefon i komputer
Język popularnych transmisji
Otwórz kanał
Obraz i czat
Układ
Znajdź moment
Ominęło cię {n} s. Dotknij tutaj, aby je obejrzeć.
Po lewej
Ukryty
Automatycznie
Czarny
Ciemny
Fioletowy
Biały
Własny kolor
Zielony
Indygo
Niebieski
Błękitny
Morski
Szmaragdowy
Limonkowy
Bursztynowy
Pomarańczowy
Czerwony
Różowy
Srebrny
Odznaki
Emoji
Otwarte transmisje
{n} wiadomości na sekundę
Sprawdzanie…
Wstrzymane na 10 minut
Reklamy
Przełączanie
Kick nie udostępnia teraz czatu. Wkrótce kolejna próba.
Ukryj {name}
Ukrywaj transmisje offline
Wypełnij cały ekran
Krawędzie obrazu mogą zostać przycięte
Jedna transmisja musi zostać
{name} jest w tym momencie offline
Wiadomość usunięta
Zbanowany
Czasowo wykluczony
Pokazuj usunięte wiadomości
Tylko {name}
Wróć do wszystkich transmisji
Raport odtwarzania
Mało pamięci na tym urządzeniu: dalej działa tylko {name}
Odtwarzanie wstrzymane: na tym urządzeniu jest za mało pamięci
`,
tr: `
Birlikte izle
Aynı anda ne zaman yayında olduklarını görmek için iki veya daha fazla kanal ekle. Kayıtlar doğrudan Kick’ten oynatılır.
Takip ettiklerinin ortak yayınları
Son izlenenler
{time} anında durduruldu
Devam et
Kaldır
{name} kaldır
Kanal adı
Adıyla kanal ekle
{name} adında bir Kick kanalı yok
Kayıtları aranıyor…
Kick’te aynı anda yayında oldukları bir kayıt yok.
Aynı anda yayında
{a} – {b}
şimdi
birlikte {time}
{m} dk
{h} sa
{h} sa {m} dk
Yükleniyor…
Bu yayın yüklenemedi
Yayınlar hazırlanıyor…
{names} kanalının bazı kayıtları artık Kick’te yok, atlandı
Geri
Genişliği değiştirmek için sürükle
Konum
1 dakika geri
1 dakika ileri
Oynat
Duraklat
Ses düzeyi
Buradan başlat
Başlangıcı göster
Bu andan öncesini gizler. Sonra yeniden gösterebilirsin.
Zamana git
Resimlerle bul
İşaret ekle
İşaretler
Sesle eşleştir
Bu an çevresindeki sesi karşılaştırır ve farkı düzeltir
Elle ayarla
Sohbet
Kalite
Hız
Otomatik kalite
Klip indir
Tam ekran
Tüm sesler
Izgara
Biri büyük
Yalnızca biri
Her videonun altında sohbet
Videolar ortada, sohbetler yanlarda
Her videonun yanında sohbet
Sohbetin yeri
Sohbet solda
Sohbet sağda
Sohbet altta
Tüm sohbetler birleşik
Tüm sohbetler yan yana
{name} sohbeti
Çevrimdışı, {time} sonra dönecek
Bu yayın bitti
Gerçek saat: {time}
Yayınların yüklenmesi bekleniyor…
Eşzamanlama düzeltiliyor…
Dinleniyor
Ses eşleştiriliyor…
Sesle eşleştirildi
Eşleştirildi, ama {names} için emin değil
Burada net bir ortak ses yok. Yayınlar gerçek saatlerini izliyor. Birlikte konuştukları bir yerde yeniden dene.
Bir yayın geride kalıyorsa ileri al. Değişiklik hemen görünür.
Ses
{n} sn
Geri al
İleri al
İşaret {n}
İşaret eklendi
Henüz işaret yok. Eklemek için izlerken M’ye bas.
İşaret adı
Sil
Zaman (saat:dakika:saniye)
Git
1:30 gibi bir zaman yaz, en çok {time}
Yakından bakmak için resme tıkla, oraya gitmek için çift tıkla.
Tümünü göster
Başlangıç
Bitiş
Klasör
Henüz seçilmedi
Seç
İndir
İptal
1:30 gibi geçerli bir başlangıç ve bitiş yaz
Bunun için ffmpeg gerekiyor, bu cihazda bulunamadı.
{n} dosya, yaklaşık {size} GB
Önce bir klasör seç
İndiriliyor…
Tamamlandı: {files}
Her yayından bir klip indir
Kapat
{name} dinle
{name} sohbetini göster veya gizle
Sohbette ara
Daha küçük yazı
Daha büyük yazı
En yeni mesajlar
Yazılacak sohbet:
Tek listede birleştir
Ayır
{name} sohbetine yaz
Tüm sohbetler
Ortak yayınlar
Aynı anda yayında olanlarla izle
{names} ile
{names} ile aynı anda
{name} ve {n} kişi daha
Birlikte izlemek için tıkla
Ekle
Yalnızca aynı oyun
Aynı anda ne yayınladıklarını görmek için başka bir kanal ekle veya favorilerini takip et.
Takip ettiklerinden kimse o sırada yayında değildi. Başka bir kanal ekle.
Şu an yayında
En çok {n} yayın birlikte izlenebilir
Çoklu görünüm
Daha fazla
Kategori bul
Kategori bulunamadı
{n} takipçi
Kanalları kalp düğmesiyle takip et veya buradan ekle.
Önce Kick’e giriş yap
Kick’te bulunamadı
Kick {n} hatasıyla yanıt verdi
Bu kayıt kullanılamıyor. Silinmiş veya yalnızca abonelere açık olabilir.
Bu henüz Kick ile çalışmıyor
{name} abone oldu
{n} ay
{name} {n} abonelik hediye etti
{name} kullandı: {what}
{name} buraya {n} izleyici getirdi
Bağlantı koptu
Mesaj gönderilmedi
Bir şeyler ters gitti
Bu anda en az iki yayın açık olmalı
Bu diskte yeterli yer yok
Yayıncı
Moderatör
Kurucu
Abone
Hediye abonelikler
Doğrulanmış
Bot
Dil
Seçenekler için OK’a bas
Birlikte izlenecek yayınları seç
En az 3 harf yazın
Alan
Yalnızca ses
Canlıya dön
Videonun üstünde sohbet
Sohbetin zirveleri
{time} konumundan devam et
İzlemeye devam et
Hızlı
Akan
Akan yorumlar
Baştan
Büyük
Liste
Orta
Sohbetin en hareketli olduğu anlar
Sonraki klip
Bu sohbette belirgin bir zirve yok
Normal
Kapalı
Opaklık
Orijinal
Oynat / duraklat
Art arda oynat
Önceki klip
Kalite ve ses
Tüm kaydın sohbeti okunuyor…
Son saniyeleri tekrar izle
{n} sn tekrar
Kaydedildi: {name}
Kaydediliyor…
Göster
Yavaş
Küçük
Daha küçük dosya
Yazı boyutu
Bu kanal yayınlarının kayıtlarını saklamıyor
Bu klip oynatılamadı
Üst yarı
Üst çeyrek
Tüm görüntü
{n} kat daha hareketli
Daha net görüntü
Dengeli
Güçlü
Ekran kartı görüntüyü büyütür ve keskinleştirir. En çok yayın ekrandan küçük olduğunda işe yarar.
Bu cihaz görüntüyü iyileştirmek için çok yavaş, bu yüzden kapatıldı
Kaydet
Bir bölümü tekrarla
Daha sonra izle
Daha sonra izle listesinden çıkar
Daha sonra izle listesine eklendi
Daha sonra izle listesinden çıkarıldı
İzlendi
Atlama düğmeleri
Atlama düğmeleri: {n} sn
{n} dk
{n} sn geri
{n} sn ileri
Yakınlaştır
Yakınlaştırmak için Ctrl + tekerlek, taşımak için sürükle
Tüm görüntüye dön
Kaçırdığımı öner
Aynı andan devam et
En yeni ana git
Takılmadan sonra
Canlı yayına yavaşça yetiş
Açık
Burada başlar
Burada biter
Tekrarı durdur
Kaçırdığın {n} sn'yi izle
{n} sn kaçırdın. İzlemek için OK'a bas.
Durdur ve kaydet
Kaydı başlat
Klasörü aç
Kendi kanalın sınırsız kaydedilir. Diğer kanallardan en fazla 3 dakika saklanır, çünkü Kick yalnızca kendi kanalının kayıtlarını saklamaya izin verir.
OK: büyüt, oklar: taşı, Geri: bitti
Oynatma {n} dk sonra durur
Çevir
MyMemory çevirisi
{name} hakkında not
Yalnızca sen görürsün. Bu cihazda kalır.
Sohbet seçenekleri
İfadelerin hareketini durdur
Tekrarlanan mesajları birleştir
Mesajları sesli oku
Tarayıcında açılır
Hazır mesaj ekle
Hazır mesajlar
Kelime veya ad
Tüm sohbette ara
Öncesinde ara
Sonrasında ara
Durdur
Şu andan başlar. Bir saatlik sohbet yaklaşık 4 dakika sürer.
Henüz bir şey bulunamadı
{time} anına kadar arandı
Çeviri hizmeti bugünkü sınırına ulaştı
Tahminler kanal puanı harcar, bu yüzden Kick sayfasında yapılır.
{a} ve {b} birlikte yayında
İkisini de izle
Kopyaladığın Kick bağlantısı açılsın mı?
Aç
Takip ettiğim iki kişi birlikte yayındayken haber ver
Birinin başlığı diğerinin adını içerdiğinde
Kopyaladığım Kick bağlantısını açmayı öner
Kopyaladıktan sonra Streamlign’a döndüğünde
Tarayıcında bir düğme
Bunu kopyala, yeni bir yer iminin adresi yap, sonra herhangi bir Kick sayfasında o yer imine bas.
Kopyala
Kopyalandı
Takipleri ve ayarları TV’ye taşı veya TV’den al
Takipleri ve ayarları bilgisayara taşı veya bilgisayardan al
Hiçbir tarafta bir şey silinmez.
TV’de Ayarlar’ı aç ve aynı seçeneği seç: bir kod gösterir. İkisi de aynı ev ağında olmalı.
Bilgisayardaki Streamlign’da Ayarlar’ı aç, aynı seçeneği seç ve bu kodu yaz. Bitene kadar bunu açık tut.
TV’deki kod
TV’ye gönder
TV’den al
Kodu göster
Tamam
{n} kanal eklendi
TV yanıt vermedi. Kodu ve ikisinin aynı ağda olduğunu kontrol et.
TV bir ev ağında değil
Yayın bildirimleri
Uygulama açıkken
Uygulama kapalıyken de
Bu uygulama için bildirimlere izin verilmiyor. TV’nin ayarlarından izin ver.
İzle
En yüksek ses
Sesi yükselen yayına kendiliğinden geçer
En güçlü ortak an
Hiçbir an tüm sohbetlerde aynı anda güçlü değildi
Ortak an {i} / {n}
Sohbetler okunuyor…
Bu anın bağlantısını kopyala
Bağlantı kopyalandı. Streamlign’da tüm yayınları bu anda açar; başka yerde Kick’teki kaydı açar.
Kaydetme biçimi
Her yayın için bir dosya
Tek video, yan yana
Tek video, üst üste
Ortak video en fazla {n} dakika olabilir
Video bu cihazda oluşturulur, bu yüzden birkaç dakika sürebilir.
Tek video, telefon için dikey
Yayınlar
Sohbet yok
Sohbet çiziliyor…
Video hazırlanıyor…
En az birini seçin
En iyi anların videosu
Her anın uzunluğu
Videoyu oluştur
Toplam uzunluk: {time}
En iyi anlar
Video kaydetme aracı (ffmpeg)
Videoları ve klipleri birleştirir, keser ve küçültür.
Hazır
Streamlign’ın videoları kaydetmek ve birleştirmek için ihtiyaç duyduğu ücretsiz bir araç. GitHub’dan, ffmpeg.org’un gösterdiği sürümlerden gelir.
ffmpeg’i indir ({n} MB)
İndirme başarısız oldu. Bağlantıyı kontrol edip yeniden deneyin.
Telefonu kumanda olarak kullan
Aynı Wi-Fi’deki bir telefonun kamerasıyla tarayın veya adresi tarayıcısına yazın.
Gönder
TV yanıt vermiyor. Streamlign TV’de açık mı?
Kapat
Aramak için yazın veya bir Kick bağlantısı yapıştırın
Bir arkadaş katıldı
Bu kodla bir oda yok. Arkadaşınızdan yeniden başlatmasını isteyin.
Odaya ulaşılamadı. Bağlantıyı kontrol edin.
Bağlantıyı kopyala
Odadaki herkes aynı anı görür. Herkes, hepsi için oynatabilir, duraklatabilir veya atlayabilir.
Katıl
Odadan ayrıl
Bağlantı kopyalandı. Arkadaşınız onu Streamlign ile açar.
Oda kodu
Odalar ücretsiz ntfy.sh hizmetiyle çalışır. Yalnızca gösterilen anla ilgili şifreli mesajları iletir.
Oda başlat
Bugün bu odada çok fazla değişiklik oldu. Daha sonra deneyin.
Arkadaşlarla izle
{code} odasındasınız
Bu uygulama için bildirimlere izin verilmiyor. Telefonun ayarlarından izin verin.
Telefon bir ev ağında değil
Altyazılar
Bu yayında altyazı yok
Kick altyazıları konuşmadan otomatik oluşturur, bu yüzden hatalar içerir. Arapça konuşma henüz tanınmıyor.
Görüntü al
Daha yüksek ses
Ses en fazla %200
{name}, {channel} sohbetinde senden bahsetti
Biri benden bahsedince bildir
Başka bir pencere öndeyken sohbette adın yazılınca gelen Windows bildirimi
Geçmiş yayınlar
Tekrar dene
Diğer seçenekler
OK: izle · OK'e basılı tut: diğer seçenekler
Son aramalar
Temizle
Kanallar, kategoriler ve yayınlar
Şu an birlikte yayında
Popüler kategoriler
Kanallar
Takip ettiklerinden kimse şu an yayında değil
Kanalları takip et, önce burada görünsünler
Genel
Oynatma
Telefon ve bilgisayar
Popüler yayınların dili
Kanalı aç
Görüntü ve sohbet
Düzen
Bir an bul
{n} sn kaçırdın. İzlemek için buraya dokun.
Solda
Gizli
Otomatik
Siyah
Koyu
Mor
Beyaz
Özel renk
Yeşil
Çivit
Mavi
Gök mavisi
Deniz yeşili
Zümrüt
Misket limonu
Kehribar
Turuncu
Kırmızı
Pembe
Gümüş
Rozetler
Emoji
Açık yayınlar
Saniyede {n} mesaj
Deneniyor…
10 dakika duraklatıldı
Reklamlar
Geçiş
Kick şu anda sohbeti vermiyor. Yakında yeniden denenecek.
{name} yayınını gizle
Çevrimdışı yayınları gizle
Tüm ekranı doldur
Görüntülerin kenarları kesilebilir
Bir yayın kalmalı
{name} bu anda çevrimdışı
Mesaj silindi
Yasaklandı
Geçici olarak susturuldu
Silinen mesajları göster
Yalnızca {name}
Tüm yayınlara dön
Oynatma raporu
Bu cihazda az bellek kaldı: yalnızca {name} devam ediyor
Oynatma duraklatıldı: bu cihazda çok az bellek kaldı
`,
gl: `
Ver xuntos
Engade dúas ou máis canles para ver cando estiveron en directo á vez. As gravacións vense directamente desde Kick.
En común entre os que segues
Vistos hai pouco
parado en {time}
Continuar
Quitar
Quitar a {name}
Nome da canle
Engadir unha canle polo nome
Non hai ningunha canle de Kick chamada {name}
Buscando nas súas gravacións…
Kick non ten gravacións nas que estivesen en directo á vez.
En directo á vez
de {a} a {b}
agora
xuntos durante {time}
{m} min
{h} h
{h} h {m} min
Cargando…
Non se puido cargar esta emisión
Preparando as emisións…
Algunhas gravacións de {names} xa non están en Kick e omitíronse
Atrás
Arrastra para cambiar o ancho
Posición
1 minuto atrás
1 minuto adiante
Reproducir
Pausa
Volume
Comezar aquí
Mostrar o principio
Oculta todo o anterior a este momento. Podes mostralo de novo despois.
Ir a un momento
Buscar por imaxes
Engadir marca
Marcas
Axustar polo son
Compara o son arredor deste momento e corrixe a diferenza
Axustar á man
Chat
Calidade
Velocidade
Calidade automática
Descargar un clip
Pantalla completa
Todos os sons
Grella
Un grande
Só un
Chat debaixo de cada vídeo
Vídeos no centro, chats aos lados
Chat xunto a cada vídeo
Posición do chat
Chat á esquerda
Chat á dereita
Chat abaixo
Todos os chats unidos
Todos os chats lado a lado
Chat de {name}
Desconectado, volve en {time}
Esta emisión rematou
Hora real: {time}
Agardando a que carguen as emisións…
Corrixindo a sincronización…
Escoitando
Axustando o son…
Axustadas polo son
Axustadas, pero sen certeza sobre {names}
Aquí non hai un son común claro. As emisións seguen a súa hora real. Proba cando falen xuntos.
Se unha emisión vai con atraso, adiántaa. Os cambios vense ao momento.
Son
{n} s
Atrasar
Adiantar
Marca {n}
Marca engadida
Aínda non hai marcas. Preme M mentres miras para engadir unha.
Nome da marca
Eliminar
Tempo (horas:minutos:segundos)
Ir
Escribe un tempo como 1:30, ata {time}
Preme nunha imaxe para achegarte e dúas veces para ir alí.
Mostrar todo
Desde
Ata
Cartafol
Sen elixir
Elixir
Descargar
Cancelar
Escribe un inicio e un final válidos, como 1:30
Isto precisa ffmpeg, que non se atopou neste dispositivo.
{n} ficheiros, uns {size} GB
Elixe primeiro un cartafol
Descargando…
Rematado: {files}
Descargar un clip de cada emisión
Pechar
Escoitar a {name}
Mostrar ou ocultar o chat de {name}
Buscar no chat
Texto máis pequeno
Texto máis grande
Mensaxes máis recentes
Escribir a:
Unir nunha lista
Separar
Escribir no chat de {name}
Todos os chats
Emisións en común
Ver con quen estaba en directo á vez
Con {names}
Á vez que {names}
{name} e {n} máis
Preme para velos xuntos
Engadir
Só o mesmo xogo
Engade outra canle ou segue as túas favoritas para ver que emitiron á vez.
Ninguén a quen segues estaba en directo entón. Engade outra canle para buscar nela.
En directo agora
Pódense ver xuntas ata {n} emisións
Multivista
Máis
Buscar unha categoría
Non se atopou ningunha categoría
{n} seguidores
Segue canles co corazón ou engade unha aquí.
Primeiro inicia sesión en Kick
Non está en Kick
Kick respondeu co erro {n}
Esta gravación non está dispoñible. Pode estar eliminada ou ser só para subscritores.
Isto aínda non funciona con Kick
{name} subscribiuse
{n} meses
{name} regalou {n} subscricións
{name} trocou: {what}
{name} trouxo {n} espectadores
Conexión perdida
A mensaxe non se enviou
Algo saíu mal
Polo menos dúas emisións deben estar activas neste momento
Non hai espazo suficiente neste disco
Streamer
Moderador
Fundador
Subscritor
Subscricións regaladas
Verificado
Bot
Idioma
Preme OK para ver opcións
Elixe emisións para velas xuntas
Escribe polo menos 3 letras
Zona
Só audio
Volver ao directo
Chat sobre o vídeo
Picos do chat
Continuar desde {time}
Seguir vendo
Rápida
En movemento
Comentarios en movemento
Desde o principio
Grande
Lista
Mediano
Momentos con máis actividade no chat
Clip seguinte
Non hai picos claros neste chat
Normal
Desactivado
Opacidade
Orixinal
Reproducir / pausar
Reproducir un tras outro
Clip anterior
Calidade e volume
Lendo o chat de toda a gravación…
Repetir os últimos segundos
Repetir {n} s
Gardado: {name}
Gardando…
Amosar
Lenta
Pequeno
Ficheiro máis pequeno
Tamaño do texto
Esta canle non garda gravacións dos seus directos
Non se puido reproducir este clip
Metade superior
Cuarto superior
Toda a imaxe
{n}× máis activo
Imaxe máis nítida
Equilibrado
Forte
A tarxeta gráfica amplía a imaxe e faina máis nítida. Axuda máis cando o directo é máis pequeno ca a pantalla.
Este dispositivo é lento de máis para mellorar a imaxe, así que se desactivou
Gravar
Repetir unha parte
Ver máis tarde
Quitar de Ver máis tarde
Engadido a Ver máis tarde
Quitado de Ver máis tarde
Visto
Botóns de salto
Botóns de salto: {n} s
{n} min
Retroceder {n} s
Avanzar {n} s
Zoom
Ctrl + roda para ampliar, arrastra para mover
Volver á imaxe completa
Ofrecer o que perdín
Seguir desde o mesmo momento
Ir ao momento máis recente
Despois dun corte
Alcanzar o directo suavemente
Si
Comeza aquí
Remata aquí
Deixar de repetir
Ver os {n} s que perdiches
Perdiches {n} s. Preme OK para velos.
Parar e gardar
Comezar a gravar
Abrir o cartafol
A túa propia canle grávase sen límite. Doutras canles gárdanse ata 3 minutos, porque Kick só permite conservar gravacións da propia canle.
OK: ampliar, frechas: mover, Atrás: rematar
A reprodución detense en {n} min
Traducir
Traducido por MyMemory
Nota sobre {name}
Só ti a ves. Queda neste dispositivo.
Opcións do chat
Deter o movemento dos emotes
Agrupar mensaxes repetidas
Ler as mensaxes en voz alta
Ábrese no teu navegador
Engadir unha mensaxe preparada
Mensaxes preparadas
Palabra ou nome
Buscar en todo o chat
Buscar antes
Buscar despois
Deter
Comeza no momento actual. Unha hora de chat tarda uns 4 minutos.
Aínda non se atopou nada
Buscado ata {time}
O servizo de tradución acadou o límite de hoxe
As predicións gastan puntos da canle, por iso se fan na páxina de Kick.
{a} e {b} están en directo xuntos
Ver os dous
Abrir a ligazón de Kick que copiaches?
Abrir
Avisarme cando dous que sigo estean en directo xuntos
Cando o título dun nomea o outro
Ofrecer abrir unha ligazón de Kick copiada
Cando volves a Streamlign despois de copiala
Un botón no teu navegador
Copia isto, ponno como enderezo dun marcador novo e preme ese marcador en calquera páxina de Kick.
Copiar
Copiado
Pasar seguidos e axustes á TV ou desde ela
Pasar seguidos e axustes ao ordenador ou desde el
Non se elimina nada en ningún lado.
Na TV abre Axustes e escolle a mesma opción: amosa un código. Ambos deben estar na mesma rede doméstica.
En Streamlign no ordenador abre Axustes, escolle a mesma opción e escribe este código. Mantén isto aberto ata que remate.
Código da TV
Enviar á TV
Traer da TV
Amosar o código
Feito
{n} canles engadidas
A TV non respondeu. Comproba o código e que ambos estean na mesma rede.
A TV non está nunha rede doméstica
Avisos de directo
Coa aplicación aberta
Tamén coa aplicación pechada
As notificacións non están permitidas para esta aplicación. Permíteas nos axustes da TV.
Ver
O máis alto
Pasa só ao directo que sobe de volume
Momento compartido máis intenso
Ningún momento foi intenso en todos os chats á vez
Momento compartido {i} de {n}
Lendo os chats…
Copiar unha ligazón a este momento
Ligazón copiada. En Streamlign abre todos os directos neste momento; noutro lugar abre a gravación en Kick.
Gardar como
Un ficheiro por directo
Un só vídeo, un ao lado do outro
Un só vídeo, un enriba do outro
Un vídeo conxunto pode durar ata {n} minutos
O vídeo créase neste dispositivo, así que pode tardar uns minutos.
Un só vídeo, vertical para o móbil
Directos
Sen chat
Debuxando o chat…
Creando o vídeo…
Escolle polo menos un
Vídeo dos mellores momentos
Duración de cada momento
Crear o vídeo
Duración total: {time}
Mellores momentos
Ferramenta para gardar vídeos (ffmpeg)
Une, corta e reduce vídeos e clips.
Listo
Unha ferramenta gratuíta que Streamlign precisa para gardar e unir vídeos. Vén de GitHub, das versións que indica ffmpeg.org.
Obter ffmpeg ({n} MB)
A descarga fallou. Comproba a conexión e téntao de novo.
Teléfono como mando
Escanéao coa cámara dun teléfono na mesma Wi-Fi, ou escribe o enderezo no seu navegador.
Enviar
A tele non responde. Está Streamlign aberto nela?
Desactivar
Escribe para buscar ou pega unha ligazón de Kick
Uniuse un amigo
Non hai ningunha sala con este código. Pídelle ao teu amigo que a inicie de novo.
Non se puido acceder á sala. Comproba a conexión.
Copiar a ligazón
Todos na sala ven o mesmo momento. Calquera pode reproducir, pausar ou saltar para todos.
Unirse
Saír da sala
Ligazón copiada. O teu amigo ábrea con Streamlign.
Código da sala
As salas funcionan co servizo gratuíto ntfy.sh. Só transmite mensaxes cifradas sobre o momento que se ve.
Crear unha sala
Demasiados cambios nesta sala hoxe. Téntao máis tarde.
Ver con amigos
Estás na sala {code}
Os avisos non están permitidos para esta aplicación. Permíteos nos axustes do teléfono.
O teléfono non está nunha rede doméstica
Subtítulos
Este directo non ten subtítulos
Kick crea os subtítulos automaticamente a partir da voz, por iso conteñen erros. O árabe falado aínda non se recoñece.
Facer unha captura
Son máis alto
Volume ata o 200 %
{name} mencionoute no chat de {channel}
Avisar cando alguén me mencione
Un aviso de Windows cando escriben o teu nome no chat e tes outra ventá diante
Directos anteriores
Tentar de novo
Máis opcións
OK: ver · manter OK: máis opcións
Buscas recentes
Borrar
Canles, categorías e directos
En directo xuntos agora
Categorías populares
Canles
Ninguén a quen segues está en directo
Segue canles e aparecerán aquí primeiro
Xeral
Reprodución
Teléfono e ordenador
Idioma dos directos populares
Abrir a canle
Imaxe e chat
Disposición
Buscar un momento
Perdiches {n} s. Toca aquí para velos.
Esquerda
Oculto
Automático
Negro
Escuro
Morado
Branco
Cor personalizada
Verde
Índigo
Azul
Azul celeste
Verde azulado
Esmeralda
Lima
Ámbar
Laranxa
Vermello
Rosa
Prata
Insignias
Emoji
Directos abertos
{n} mensaxes por segundo
Probando…
En pausa 10 minutos
Anuncios
Cambio
Kick non entrega o chat agora mesmo. Volverase intentar en breve.
Ocultar {name}
Ocultar os directos desconectados
Encher toda a pantalla
Os bordos das imaxes poden cortarse
Ten que quedar un directo
{name} non está en directo neste momento
Mensaxe eliminada
Expulsado
Suspendido temporalmente
Amosar as mensaxes eliminadas
Só {name}
Volver a todos os directos
Informe de reprodución
Queda pouca memoria neste dispositivo: só continúa {name}
Reprodución en pausa: queda moi pouca memoria neste dispositivo
`,
id: `
Tonton bersama
Tambahkan dua kanal atau lebih untuk melihat kapan mereka siaran bersamaan. Rekaman diputar langsung dari Kick.
Siaran bersama dari yang kamu ikuti
Baru ditonton
berhenti di {time}
Lanjutkan
Hapus
Hapus {name}
Nama kanal
Tambah kanal dengan nama
Tidak ada kanal Kick bernama {name}
Mencari di rekaman mereka…
Kick tidak punya rekaman saat mereka siaran bersamaan.
Siaran bersamaan
{a} sampai {b}
sekarang
bersama selama {time}
{m} mnt
{h} jam
{h} jam {m} mnt
Memuat…
Siaran ini tidak bisa dimuat
Menyiapkan siaran…
Beberapa rekaman {names} sudah tidak ada di Kick, jadi dilewati
Kembali
Seret untuk mengubah lebar
Posisi
Mundur 1 menit
Maju 1 menit
Putar
Jeda
Volume
Mulai di sini
Tampilkan awal
Menyembunyikan semua sebelum saat ini. Kamu bisa menampilkannya lagi nanti.
Pergi ke waktu
Cari dengan gambar
Tambah tanda
Tanda
Cocokkan dengan suara
Membandingkan suara di sekitar saat ini dan memperbaiki selisihnya
Atur manual
Chat
Kualitas
Kecepatan
Kualitas otomatis
Unduh klip
Layar penuh
Semua suara
Kisi
Satu besar
Satu saja
Chat di bawah tiap video
Video di tengah, chat di samping
Chat di sebelah tiap video
Posisi chat
Chat di kiri
Chat di kanan
Chat di bawah
Semua chat digabung
Semua chat berdampingan
Chat {name}
Offline, kembali dalam {time}
Siaran ini sudah selesai
Waktu nyata: {time}
Menunggu siaran dimuat…
Memperbaiki sinkronisasi…
Didengar
Mencocokkan suara…
Dicocokkan dengan suara
Dicocokkan, tetapi belum pasti untuk {names}
Tidak ada suara bersama yang jelas di sini. Siaran mengikuti waktu nyata. Coba saat mereka berbicara bersama.
Jika satu siaran terlambat, majukan. Perubahan langsung terlihat.
Suara
{n} dtk
Mundurkan
Majukan
Tanda {n}
Tanda ditambahkan
Belum ada tanda. Tekan M saat menonton untuk menambahkan.
Nama tanda
Hapus
Waktu (jam:menit:detik)
Pergi
Tulis waktu seperti 1:30, paling lama {time}
Klik gambar untuk melihat lebih dekat, klik dua kali untuk ke sana.
Tampilkan semua
Dari
Sampai
Folder
Belum dipilih
Pilih
Unduh
Batal
Tulis awal dan akhir yang benar, seperti 1:30
Ini memerlukan ffmpeg, yang tidak ditemukan di perangkat ini.
{n} berkas, sekitar {size} GB
Pilih folder dulu
Mengunduh…
Selesai: {files}
Unduh klip dari tiap siaran
Tutup
Dengarkan {name}
Tampilkan atau sembunyikan chat {name}
Cari di chat
Teks lebih kecil
Teks lebih besar
Pesan terbaru
Tulis ke:
Gabungkan jadi satu daftar
Pisahkan
Tulis di chat {name}
Semua chat
Siaran bersama
Tonton dengan yang siaran bersamaan
Bersama {names}
Bersamaan dengan {names}
{name} dan {n} lainnya
Klik untuk menonton bersama
Tambah
Hanya gim yang sama
Tambah kanal lain atau ikuti favoritmu untuk melihat siaran mereka yang bersamaan.
Tidak ada yang kamu ikuti sedang siaran saat itu. Tambah kanal lain untuk mencari di sana.
Sedang siaran
Paling banyak {n} siaran bisa ditonton bersama
Multi-tampilan
Lainnya
Cari kategori
Kategori tidak ditemukan
{n} pengikut
Ikuti kanal dengan tombol hati, atau tambah di sini.
Masuk ke Kick dulu
Tidak ditemukan di Kick
Kick menjawab dengan kesalahan {n}
Rekaman ini tidak tersedia. Mungkin sudah dihapus atau hanya untuk pelanggan.
Ini belum bisa dipakai dengan Kick
{name} berlangganan
{n} bulan
{name} menghadiahkan {n} langganan
{name} menukar: {what}
{name} membawa {n} penonton ke sini
Koneksi terputus
Pesan tidak terkirim
Terjadi kesalahan
Setidaknya dua siaran harus berjalan pada saat ini
Ruang di disk ini tidak cukup
Penyiar
Moderator
Pendiri
Pelanggan
Langganan hadiah
Terverifikasi
Bot
Bahasa
Tekan OK untuk opsi
Pilih siaran untuk ditonton bersama
Ketik minimal 3 huruf
Area
Hanya audio
Kembali ke siaran langsung
Chat di atas video
Puncak chat
Lanjutkan dari {time}
Lanjutkan menonton
Cepat
Bergerak
Komentar bergerak
Dari awal
Besar
Daftar
Sedang
Saat chat paling ramai
Klip berikutnya
Tidak ada puncak yang jelas di chat ini
Normal
Mati
Opasitas
Asli
Putar / jeda
Putar berurutan
Klip sebelumnya
Kualitas dan volume
Membaca chat seluruh rekaman…
Putar ulang detik terakhir
Ulangi {n} dtk
Tersimpan: {name}
Menyimpan…
Tampilkan
Lambat
Kecil
File lebih kecil
Ukuran teks
Kanal ini tidak menyimpan rekaman siarannya
Klip ini tidak dapat diputar
Separuh atas
Seperempat atas
Seluruh gambar
{n}× lebih ramai
Gambar lebih jernih
Seimbang
Kuat
Kartu grafis memperbesar dan mempertajam gambar. Paling membantu saat siaran lebih kecil dari layar.
Perangkat ini terlalu lambat untuk memperbaiki gambar, jadi fitur ini dimatikan
Rekam
Ulangi satu bagian
Tonton nanti
Hapus dari Tonton nanti
Ditambahkan ke Tonton nanti
Dihapus dari Tonton nanti
Sudah ditonton
Tombol lompat
Tombol lompat: {n} dtk
{n} mnt
Mundur {n} dtk
Maju {n} dtk
Zoom
Ctrl + roda untuk memperbesar, seret untuk menggeser
Kembali ke gambar utuh
Tawarkan yang terlewat
Lanjutkan dari momen yang sama
Ke momen terbaru
Setelah tersendat
Kejar siaran langsung perlahan
Aktif
Mulai di sini
Berakhir di sini
Berhenti mengulang
Tonton {n} dtk yang terlewat
Kamu melewatkan {n} dtk. Tekan OK untuk menontonnya.
Berhenti dan simpan
Mulai merekam
Buka folder
Channel milikmu direkam tanpa batas. Dari channel lain disimpan paling lama 3 menit, karena Kick hanya mengizinkan menyimpan rekaman channel sendiri.
OK: perbesar, panah: geser, Kembali: selesai
Pemutaran berhenti dalam {n} mnt
Terjemahkan
Diterjemahkan oleh MyMemory
Catatan tentang {name}
Hanya kamu yang melihatnya. Tersimpan di perangkat ini.
Opsi obrolan
Hentikan gerakan emote
Gabungkan pesan berulang
Bacakan pesan
Terbuka di browser kamu
Tambah pesan siap pakai
Pesan siap pakai
Kata atau nama
Cari di seluruh obrolan
Cari sebelumnya
Cari sesudahnya
Hentikan
Dimulai dari saat ini. Satu jam obrolan butuh sekitar 4 menit.
Belum ada yang ditemukan
Dicari sampai {time}
Layanan terjemahan mencapai batas hari ini
Prediksi memakai poin channel, jadi dilakukan di halaman Kick.
{a} dan {b} sedang live bersama
Tonton keduanya
Buka tautan Kick yang Anda salin?
Buka
Beri tahu saya saat dua yang saya ikuti live bersama
Saat judul salah satunya menyebut yang lain
Tawarkan membuka tautan Kick yang saya salin
Saat Anda kembali ke Streamlign setelah menyalinnya
Tombol di browser Anda
Salin ini, jadikan alamat bookmark baru, lalu tekan bookmark itu di halaman Kick mana pun.
Salin
Disalin
Pindahkan daftar ikuti dan pengaturan ke atau dari TV
Pindahkan daftar ikuti dan pengaturan ke atau dari komputer
Tidak ada yang dihapus di kedua sisi.
Di TV buka Pengaturan dan pilih menu yang sama: kode akan muncul. Keduanya harus berada di jaringan rumah yang sama.
Di Streamlign pada komputer buka Pengaturan, pilih menu yang sama dan ketik kode ini. Biarkan ini terbuka sampai selesai.
Kode dari TV
Kirim ke TV
Ambil dari TV
Tampilkan kode
Selesai
{n} kanal ditambahkan
TV tidak menjawab. Periksa kodenya dan pastikan keduanya di jaringan yang sama.
TV tidak berada di jaringan rumah
Pemberitahuan live
Saat aplikasi terbuka
Juga saat aplikasi ditutup
Notifikasi tidak diizinkan untuk aplikasi ini. Izinkan di pengaturan TV.
Tonton
Paling keras
Berpindah sendiri ke siaran yang suaranya mengeras
Momen bersama paling seru
Tidak ada momen yang ramai di semua chat sekaligus
Momen bersama {i} dari {n}
Membaca chat…
Salin tautan ke momen ini
Tautan disalin. Di Streamlign, tautan membuka semua siaran pada momen ini; di tempat lain, membuka rekaman di Kick.
Simpan sebagai
Satu berkas per siaran
Satu video, berdampingan
Satu video, atas dan bawah
Satu video gabungan bisa sampai {n} menit
Video dibuat di perangkat ini, jadi bisa perlu beberapa menit.
Satu video, tegak untuk ponsel
Siaran
Tanpa chat
Menggambar chat…
Membuat video…
Pilih setidaknya satu
Video momen terbaik
Panjang setiap momen
Buat video
Panjang total: {time}
Momen terbaik
Alat penyimpan video (ffmpeg)
Menggabungkan, memotong, dan memperkecil video serta klip.
Siap
Alat gratis yang diperlukan Streamlign untuk menyimpan dan menggabungkan video. Berasal dari GitHub, dari versi yang ditunjukkan ffmpeg.org.
Unduh ffmpeg ({n} MB)
Unduhan gagal. Periksa koneksi lalu coba lagi.
Ponsel sebagai remote
Pindai dengan kamera ponsel di Wi-Fi yang sama, atau ketik alamatnya di browser ponsel.
Kirim
TV tidak merespons. Apakah Streamlign terbuka di TV?
Matikan
Ketik untuk mencari, atau tempel tautan Kick
Seorang teman bergabung
Tidak ada ruang dengan kode ini. Minta temanmu memulainya lagi.
Ruang tidak dapat dijangkau. Periksa koneksi.
Salin tautan
Semua orang di ruang melihat momen yang sama. Siapa pun bisa memutar, menjeda, atau melompat untuk semua.
Gabung
Keluar dari ruang
Tautan disalin. Temanmu membukanya dengan Streamlign.
Kode ruang
Ruang berjalan lewat layanan gratis ntfy.sh. Layanan itu hanya meneruskan pesan terenkripsi tentang momen yang ditampilkan.
Mulai ruang
Terlalu banyak perubahan di ruang ini hari ini. Coba lagi nanti.
Tonton bersama teman
Kamu berada di ruang {code}
Notifikasi tidak diizinkan untuk aplikasi ini. Izinkan di pengaturan ponsel.
Ponsel tidak berada di jaringan rumah
Teks
Siaran ini tidak memiliki teks
Kick membuat teks secara otomatis dari ucapan, jadi ada kesalahan di dalamnya. Ucapan bahasa Arab belum dikenali.
Ambil gambar
Suara lebih keras
Volume hingga 200%
{name} menyebut Anda di chat {channel}
Beri tahu saat seseorang menyebut saya
Pemberitahuan Windows saat nama Anda ditulis di chat dan jendela lain ada di depan
Siaran sebelumnya
Coba lagi
Pilihan lain
OK: tonton · tahan OK: pilihan lain
Pencarian terakhir
Hapus
Kanal, kategori, dan siaran
Sedang live bersama
Kategori populer
Kanal
Tidak ada yang kamu ikuti sedang live
Ikuti kanal agar muncul di sini lebih dulu
Umum
Pemutaran
Ponsel dan komputer
Bahasa siaran populer
Buka kanal
Gambar dan chat
Tata letak
Cari momen
Kamu melewatkan {n} dtk. Sentuh di sini untuk menontonnya.
Kiri
Disembunyikan
Otomatis
Hitam
Gelap
Ungu
Putih
Warna sendiri
Hijau
Nila
Biru
Biru langit
Hijau kebiruan
Zamrud
Hijau limau
Kuning sawo
Oranye
Merah
Merah muda
Perak
Lencana
Emoji
Siaran terbuka
{n} pesan per detik
Menguji…
Dijeda 10 menit
Iklan
Peralihan
Kick sedang tidak memberikan obrolan. Akan dicoba lagi sebentar lagi.
Sembunyikan {name}
Sembunyikan siaran yang offline
Penuhi seluruh layar
Tepi gambar mungkin terpotong
Satu siaran harus tetap ada
{name} sedang offline pada saat ini
Pesan dihapus
Diblokir
Dibisukan sementara
Tampilkan pesan yang dihapus
Hanya {name}
Kembali ke semua siaran
Laporan pemutaran
Memori perangkat ini tinggal sedikit: hanya {name} yang berlanjut
Pemutaran dijeda: memori perangkat ini terlalu sedikit
`,
ja: `
同時視聴
チャンネルを2つ以上追加すると、同じ時間に配信していた時間帯が分かります。録画はKickから直接再生します。
フォロー中の人の同時配信
最近見たもの
{time}で停止
続きを見る
削除
{name}を削除
チャンネル名
名前でチャンネルを追加
{name}というKickチャンネルはありません
録画を検索中…
同じ時間に配信していた録画はKickにありません。
同じ時間の配信
{a}～{b}
現在
{time}同時
{m}分
{h}時間
{h}時間{m}分
読み込み中…
この配信を読み込めませんでした
配信を準備中…
{names}の一部の録画はKickにないため、とばしました
戻る
ドラッグで幅を変更
位置
1分戻る
1分進む
再生
一時停止
音量
ここから始める
最初を表示
この時点より前を隠します。あとでまた表示できます。
時間を指定
画像で探す
しるしを追加
しるし
音で合わせる
この時点の前後の音を比べて、ずれを直します
手動で調整
チャット
画質
速度
自動画質
クリップを保存
全画面
すべての音
グリッド
1つを大きく
1つだけ
各動画の下にチャット
動画を中央、チャットを両側
各動画の横にチャット
チャットの位置
チャットを左に
チャットを右に
チャットを下に
すべてのチャットをまとめる
すべてのチャットを並べる
{name}のチャット
オフライン、{time}後に再開
この配信は終了しました
実際の時刻: {time}
配信の読み込みを待っています…
同期を直しています…
再生中の音
音を合わせています…
音で合わせました
合わせましたが、{names}は確実ではありません
ここには共通のはっきりした音がありません。配信は実際の時刻に合わせています。一緒に話している所で試してください。
遅れている配信は前に進めてください。変更はすぐに反映されます。
音
{n}秒
遅らせる
進める
しるし{n}
しるしを追加しました
しるしはまだありません。視聴中にMキーで追加できます。
しるしの名前
削除
時間（時:分:秒）
移動
1:30のように、{time}までの時間を入力してください
画像をクリックすると細かく表示、ダブルクリックで移動します。
すべて表示
開始
終了
フォルダー
未選択
選択
保存
キャンセル
1:30のように、正しい開始と終了を入力してください
ffmpegが必要ですが、この端末に見つかりません。
{n}ファイル、約{size} GB
先にフォルダーを選んでください
保存中…
完了: {files}
すべての配信のクリップを保存
閉じる
{name}の音を聞く
{name}のチャットを表示または非表示
チャットを検索
文字を小さく
文字を大きく
最新のメッセージ
送信先:
1つにまとめる
分ける
{name}のチャットに書く
すべてのチャット
同時配信
同じ時間に配信していた人と一緒に見る
{names}と一緒
{names}と同じ時間
{name}ほか{n}人
クリックで一緒に見る
追加
同じゲームのみ
ほかのチャンネルを追加するか、お気に入りをフォローすると、同じ時間の配信が分かります。
この時間に配信していたフォロー中の人はいません。ほかのチャンネルを追加してください。
配信中
一緒に見られるのは{n}配信までです
マルチビュー
その他
カテゴリを探す
カテゴリが見つかりません
フォロワー{n}人
ハートでチャンネルをフォローするか、ここで追加してください。
先にKickにログインしてください
Kickに見つかりません
Kickがエラー{n}を返しました
この録画は見られません。削除されたか、サブスク限定の可能性があります。
Kickではまだ使えません
{name}がサブスクしました
{n}か月
{name}がサブスクを{n}件ギフトしました
{name}が交換: {what}
{name}が視聴者{n}人を連れてきました
接続が切れました
メッセージを送信できませんでした
問題が発生しました
この時点で2つ以上の配信が必要です
このディスクの空き容量が足りません
配信者
モデレーター
ファウンダー
サブスクライバー
ギフトサブスク
認証済み
ボット
言語
OKでメニューを表示
一緒に見る配信を選んでください
3文字以上入力してください
範囲
音声のみ
ライブに戻る
動画の上にチャット
チャットの盛り上がり
{time} から再開
続きを見る
速い
流れる
流れるコメント
最初から
大
リスト
中
チャットが最も盛り上がった場面
次のクリップ
このチャットに目立った盛り上がりはありません
普通
オフ
不透明度
オリジナル
再生 / 一時停止
続けて再生
前のクリップ
画質と音量
録画全体のチャットを読み込み中…
直前をもう一度見る
{n} 秒リプレイ
保存しました: {name}
保存中…
表示
遅い
小
小さいファイル
文字サイズ
このチャンネルは配信の録画を残していません
このクリップを再生できませんでした
上半分
上 4 分の 1
画面全体
{n} 倍の盛り上がり
画質の向上
バランス
強
グラフィックカードが映像を拡大し、くっきりさせます。配信の解像度が画面より低いときに最も効果があります。
この端末では画質の向上が追いつかないため、オフにしました
録画
区間を繰り返す
後で見る
「後で見る」から削除
「後で見る」に追加しました
「後で見る」から削除しました
視聴済み
スキップボタン
スキップボタン: {n}秒
{n}分
{n}秒戻る
{n}秒進む
ズーム
Ctrl + ホイールで拡大、ドラッグで移動
全体表示に戻す
見逃した部分を提案する
同じ場面から続ける
最新の場面へ移動する
途切れた後
ゆるやかにライブへ追いつく
オン
ここから開始
ここで終了
繰り返しをやめる
見逃した{n}秒を見る
{n}秒見逃しました。OKを押すと見られます。
停止して保存
録画を開始
フォルダーを開く
自分のチャンネルは無制限に録画できます。Kickで保存が認められているのは自分のチャンネルの録画だけなので、他のチャンネルは最長3分まで保存します。
OK: 拡大、矢印: 移動、戻る: 完了
{n}分後に再生を停止します
翻訳
MyMemory による翻訳
{name} についてのメモ
見えるのは自分だけで、この端末に保存されます。
チャットの設定
エモートの動きを止める
同じメッセージをまとめる
メッセージを読み上げる
ブラウザーで開きます
定型メッセージを追加
定型メッセージ
言葉または名前
チャット全体を検索
前を検索
後を検索
停止
今の場面から始めます。1時間分のチャットに約4分かかります。
まだ見つかりません
{time} まで検索済み
翻訳サービスの本日の上限に達しました
予想はチャンネルポイントを使うため、Kick のページで行います。
{a} と {b} が一緒に配信中
両方を見る
コピーした Kick のリンクを開きますか？
開く
フォロー中の2人が一緒に配信しているとき知らせる
一方のタイトルにもう一方の名前があるとき
コピーした Kick のリンクを開くか確認する
コピーした後に Streamlign に戻ったとき
ブラウザーのボタン
これをコピーして新しいブックマークのアドレスにし、Kick のページでそのブックマークを押してください。
コピー
コピーしました
フォローと設定をテレビとの間で移す
フォローと設定をパソコンとの間で移す
どちらの側でも何も削除されません。
テレビで設定を開き、同じ項目を選ぶとコードが表示されます。両方が同じ家庭内ネットワークにある必要があります。
パソコンの Streamlign で設定を開き、同じ項目を選んでこのコードを入力してください。終わるまでこの画面を開いたままにしてください。
テレビのコード
テレビへ送る
テレビから取り込む
コードを表示
完了
{n} チャンネルを追加しました
テレビから応答がありません。コードと、両方が同じネットワークにあることを確認してください。
テレビが家庭内ネットワークに接続されていません
配信開始のお知らせ
アプリを開いている間
アプリを閉じているときも
このアプリの通知は許可されていません。テレビの設定で許可してください。
見る
音の大きい方
音が大きくなった配信へ自動で切り替えます
いちばん盛り上がった共通の場面
すべてのチャットが同時に盛り上がった場面はありません
共通の場面 {i} / {n}
チャットを読み込み中…
この場面へのリンクをコピー
リンクをコピーしました。Streamlign ではこの場面ですべての配信が開き、それ以外では Kick の録画が開きます。
保存形式
配信ごとに1ファイル
1本の動画（横並び）
1本の動画（縦並び）
1本にまとめる動画は最長 {n} 分です
動画はこのデバイスで作成されるため、数分かかることがあります。
1本の動画（スマホ向け縦長）
配信
チャットなし
チャットを描画中…
動画を作成中…
1つ以上選んでください
名場面の動画
各場面の長さ
動画を作成
合計の長さ: {time}
名場面
動画保存ツール (ffmpeg)
動画やクリップの結合、切り取り、縮小を行います。
準備完了
Streamlign が動画の保存と結合に使う無料のツールです。ffmpeg.org が案内しているビルドを GitHub から取得します。
ffmpeg を入手 ({n} MB)
ダウンロードに失敗しました。接続を確認してもう一度お試しください。
スマホをリモコンにする
同じ Wi-Fi にあるスマホのカメラで読み取るか、ブラウザーにアドレスを入力してください。
送信
テレビが応答しません。テレビで Streamlign を開いていますか？
オフにする
検索する文字を入力、または Kick のリンクを貼り付け
友だちが参加しました
このコードのルームはありません。友だちにもう一度始めてもらってください。
ルームに接続できませんでした。接続を確認してください。
リンクをコピー
ルームの全員が同じ場面を見ます。誰でも全員分の再生、一時停止、移動ができます。
参加
ルームを出る
リンクをコピーしました。友だちは Streamlign で開きます。
ルームコード
ルームは無料サービス ntfy.sh を使います。表示中の場面についての暗号化されたメッセージだけを中継します。
ルームを始める
今日はこのルームでの変更が多すぎます。後でもう一度お試しください。
友だちと見る
ルーム {code} に参加中です
このアプリの通知は許可されていません。スマホの設定で許可してください。
スマホが家庭内ネットワークに接続されていません
字幕
この配信には字幕がありません
字幕は Kick が音声から自動で作成するため、間違いが含まれます。アラビア語の音声はまだ認識されません。
画像を保存
音を大きく
音量を 200% まで
{name} さんが {channel} のチャットであなたに言及しました
自分への言及を通知
別のウィンドウを使っているときに、チャットに自分の名前が書かれると Windows の通知が出ます
過去の配信
再試行
その他の操作
OK：視聴 · OK長押し：その他の操作
最近の検索
消去
チャンネル、カテゴリー、配信
いま一緒に配信中
人気のカテゴリー
チャンネル
フォロー中の配信者は現在配信していません
チャンネルをフォローすると、ここに最初に表示されます
一般
再生
スマホとパソコン
人気の配信の言語
チャンネルを開く
映像とチャット
レイアウト
場面を探す
{n}秒見逃しました。ここをタッチすると見られます。
左
非表示
自動
黒
暗い色
紫
白
好きな色
緑
藍色
青
空色
青緑
エメラルド
ライム
琥珀色
オレンジ
赤
ピンク
銀色
バッジ
絵文字
開いている配信
1秒に{n}件
テスト中…
10分間停止中
広告
切り替え
Kickがチャットを返していません。まもなく再試行します。
{name}を隠す
オフラインの配信を隠す
画面全体に広げる
映像の端が切れることがあります
配信を1つは残してください
{name}はこの時点でオフラインです
メッセージは削除されました
BAN済み
タイムアウト中
削除されたメッセージを表示
{name} のみ
すべての配信に戻る
再生レポート
この端末のメモリが残りわずかです。{name} だけを続けます
再生を一時停止しました。この端末のメモリが足りません
`,
'zh-CN': `
同步观看
添加两个或更多频道，查看它们何时同时直播。录像直接从 Kick 播放。
你关注的人的共同直播
最近观看
停在 {time}
继续
移除
移除 {name}
频道名
按名称添加频道
Kick 上没有名为 {name} 的频道
正在搜索他们的录像…
Kick 上没有他们同时直播的录像。
同时直播
{a} 至 {b}
现在
共同 {time}
{m} 分钟
{h} 小时
{h} 小时 {m} 分钟
加载中…
无法加载此直播
正在准备直播…
{names} 的部分录像已不在 Kick 上，已跳过
返回
拖动以改变宽度
位置
后退 1 分钟
前进 1 分钟
播放
暂停
音量
从这里开始
显示开头
隐藏此刻之前的内容，之后可以再次显示。
跳到时间
按画面查找
添加标记
标记
按声音对齐
比较此刻前后的声音并修正差距
手动调整
聊天
画质
速度
自动画质
下载片段
全屏
全部声音
网格
一个放大
只看一个
每个视频下方显示聊天
视频居中，聊天在两侧
每个视频旁边显示聊天
聊天位置
聊天在左
聊天在右
聊天在下
合并所有聊天
并排所有聊天
{name} 的聊天
离线，{time} 后恢复
此直播已结束
真实时间：{time}
正在等待直播加载…
正在修正同步…
正在收听
正在对齐声音…
已按声音对齐
已对齐，但 {names} 不确定
这里没有清晰的共同声音。直播按真实时间播放。请在他们一起说话时再试。
如果某个直播落后，请将它提前。更改立即生效。
声音
{n} 秒
推后
提前
标记 {n}
已添加标记
还没有标记。观看时按 M 添加。
标记名称
删除
时间（时:分:秒）
跳转
输入时间，例如 1:30，最多 {time}
单击画面可放大范围，双击可跳到该处。
显示全部
从
到
文件夹
尚未选择
选择
下载
取消
请输入正确的开始和结束，例如 1:30
此功能需要 ffmpeg，本设备上未找到。
{n} 个文件，约 {size} GB
请先选择文件夹
正在下载…
完成：{files}
下载每个直播的片段
关闭
收听 {name}
显示或隐藏 {name} 的聊天
搜索聊天
缩小文字
放大文字
最新消息
发送到：
合并成一个列表
分开
在 {name} 的聊天中发言
所有聊天
共同直播
与同时直播的人一起观看
与 {names} 一起
与 {names} 同时
{name} 和另外 {n} 人
点击一起观看
添加
仅同一游戏
添加其他频道，或关注你喜欢的频道，查看他们同时播了什么。
你关注的人当时都没有直播。请添加其他频道。
正在直播
最多可同时观看 {n} 个直播
多画面
更多
查找分类
未找到分类
{n} 位关注者
用爱心按钮关注频道，或在此添加。
请先登录 Kick
在 Kick 上未找到
Kick 返回错误 {n}
此录像不可用，可能已删除或仅限订阅者。
此功能暂不支持 Kick
{name} 订阅了频道
{n} 个月
{name} 赠送了 {n} 个订阅
{name} 兑换了：{what}
{name} 带来了 {n} 名观众
连接已断开
消息未发送
出了点问题
此刻至少要有两个直播在进行
此磁盘空间不足
主播
管理员
创始订阅者
订阅者
赠送订阅
已认证
机器人
语言
按 OK 查看选项
选择要一起观看的直播
请至少输入 3 个字符
区域
仅音频
返回直播
视频上的聊天
聊天高峰
从 {time} 继续
继续观看
快
滚动
滚动弹幕
从头开始
大
列表
中
聊天最活跃的时刻
下一个片段
此聊天没有明显高峰
正常
关闭
不透明度
原画
播放 / 暂停
连续播放
上一个片段
画质和音量
正在读取整个录像的聊天…
重播最后几秒
重播 {n} 秒
已保存：{name}
正在保存…
显示
慢
小
较小的文件
文字大小
此频道不保留直播录像
无法播放此片段
上半部分
上方四分之一
整个画面
活跃 {n} 倍
画面更清晰
均衡
强
显卡会放大并锐化画面。当直播分辨率低于屏幕时效果最明显。
此设备太慢，无法改善画面，因此已关闭
录制
重复片段
稍后观看
从稍后观看中移除
已添加到稍后观看
已从稍后观看中移除
已看过
跳转按钮
跳转按钮：{n} 秒
{n} 分钟
后退 {n} 秒
前进 {n} 秒
放大画面
Ctrl + 滚轮缩放，拖动可移动
恢复完整画面
提示我错过的内容
从同一时刻继续
跳到最新时刻
卡顿之后
平缓追上直播
开
从这里开始
到这里结束
停止重复
观看错过的 {n} 秒
你错过了 {n} 秒。按 OK 观看。
停止并保存
开始录制
打开文件夹
你自己的频道可无限录制。其他频道最多保存 3 分钟，因为 Kick 只允许保留自己频道的录像。
OK：放大，方向键：移动，返回：完成
{n} 分钟后停止播放
翻译
由 MyMemory 翻译
关于 {name} 的备注
只有你能看到，仅保存在此设备上。
聊天选项
停止表情动画
合并重复消息
朗读消息
将在浏览器中打开
添加常用消息
常用消息
词语或名字
搜索整个聊天
向前搜索
向后搜索
停止
从当前时刻开始。一小时的聊天约需 4 分钟。
暂未找到
已搜索到 {time}
翻译服务今天的额度已用完
预测会花费频道积分，因此请在 Kick 页面上进行。
{a} 和 {b} 正在一起直播
同时观看
打开您复制的 Kick 链接？
打开
我关注的两个频道一起直播时通知我
当其中一个的标题提到另一个时
提示打开我复制的 Kick 链接
复制后回到 Streamlign 时
浏览器中的按钮
复制此内容，将其设为新书签的地址，然后在任意 Kick 页面上点击该书签。
复制
已复制
与电视互相转移关注和设置
与电脑互相转移关注和设置
两边都不会删除任何内容。
在电视上打开设置并选择同一项，会显示一个代码。两台设备必须在同一家庭网络中。
在电脑上的 Streamlign 中打开设置，选择同一项并输入此代码。完成前请保持此窗口打开。
电视上的代码
发送到电视
从电视获取
显示代码
完成
已添加 {n} 个频道
电视没有响应。请检查代码，并确认两台设备在同一网络中。
电视未连接家庭网络
开播提醒
应用打开时
应用关闭时也提醒
此应用未获准发送通知。请在电视设置中允许。
观看
声音最大
自动切换到声音变大的直播
最热的共同时刻
没有在所有聊天中同时热闹的时刻
共同时刻 {i} / {n}
正在读取聊天…
复制此刻的链接
链接已复制。在 Streamlign 中会在此刻打开所有直播；在其他地方会打开 Kick 上的录像。
保存为
每个直播一个文件
一个视频，左右并排
一个视频，上下排列
合并的视频最长 {n} 分钟
视频在本设备上制作，可能需要几分钟。
一个视频，适合手机的竖屏
直播
不要聊天
正在绘制聊天…
正在制作视频…
请至少选择一个
精彩时刻视频
每个时刻的长度
制作视频
总长度：{time}
精彩时刻
视频保存工具 (ffmpeg)
合并、剪切和压缩视频与剪辑。
已就绪
Streamlign 保存和合并视频所需的免费工具。它来自 GitHub，即 ffmpeg.org 指向的版本。
获取 ffmpeg ({n} MB)
下载失败。请检查网络连接后重试。
用手机当遥控器
用同一 Wi-Fi 下的手机相机扫描，或在手机浏览器中输入此地址。
发送
电视没有响应。电视上的 Streamlign 打开了吗？
关闭
输入文字搜索，或粘贴 Kick 链接
有朋友加入了
没有使用此代码的房间。请让朋友重新开启。
无法连接到房间。请检查网络连接。
复制链接
房间里的每个人都看到同一时刻。任何人都可以为所有人播放、暂停或跳转。
加入
离开房间
链接已复制。你的朋友用 Streamlign 打开它。
房间代码
房间通过免费服务 ntfy.sh 运行。它只转发关于当前时刻的加密消息。
开启房间
今天此房间的更改太多。请稍后再试。
和朋友一起看
你在房间 {code} 中
此应用的通知未获允许。请在手机设置中允许。
手机不在家庭网络中
字幕
此直播没有字幕
字幕由 Kick 根据语音自动生成，因此会有错误。目前还不能识别阿拉伯语。
截取画面
提高音量
音量最高 200%
{name} 在 {channel} 的聊天中提到了你
有人提到我时通知
当你在使用其他窗口而聊天中出现你的名字时，Windows 会发出通知
以往直播
重试
更多选项
OK：观看 · 长按 OK：更多选项
最近搜索
清除
频道、分类和直播
正在一起直播
热门分类
频道
你关注的人现在都没有直播
关注频道后会优先显示在这里
通用
播放
手机和电脑
热门直播的语言
打开频道
画面和聊天
布局
查找精彩时刻
你错过了 {n} 秒。点按此处观看。
左侧
隐藏
自动
黑色
深色
紫色
白色
自定义颜色
绿色
靛蓝
蓝色
天蓝
蓝绿
翠绿
青柠
琥珀
橙色
红色
粉色
银色
徽章
表情符号
已打开的直播
每秒 {n} 条消息
正在测试…
暂停 10 分钟
广告
切换
Kick 暂时不提供聊天内容，稍后会重试。
隐藏 {name}
隐藏已下播的直播
填满整个屏幕
画面边缘可能会被裁剪
必须保留一个直播
{name} 此刻不在直播
消息已删除
已封禁
已被暂时禁言
显示已删除的消息
仅看 {name}
返回所有直播
播放报告
此设备剩余内存不多：仅继续播放 {name}
播放已暂停：此设备剩余内存过少
`,
'zh-TW': `
同步觀看
加入兩個或更多頻道，查看它們何時同時直播。錄影直接從 Kick 播放。
你追隨的人的共同直播
最近觀看
停在 {time}
繼續
移除
移除 {name}
頻道名稱
依名稱加入頻道
Kick 上沒有名為 {name} 的頻道
正在搜尋他們的錄影…
Kick 上沒有他們同時直播的錄影。
同時直播
{a} 至 {b}
現在
共同 {time}
{m} 分鐘
{h} 小時
{h} 小時 {m} 分鐘
載入中…
無法載入此直播
正在準備直播…
{names} 的部分錄影已不在 Kick 上，已略過
返回
拖曳以改變寬度
位置
倒退 1 分鐘
前進 1 分鐘
播放
暫停
音量
從這裡開始
顯示開頭
隱藏此刻之前的內容，之後可以再次顯示。
跳到時間
依畫面尋找
新增標記
標記
依聲音對齊
比較此刻前後的聲音並修正差距
手動調整
聊天室
畫質
速度
自動畫質
下載片段
全螢幕
全部聲音
格狀
一個放大
只看一個
每部影片下方顯示聊天室
影片置中，聊天室在兩側
每部影片旁邊顯示聊天室
聊天室位置
聊天室在左
聊天室在右
聊天室在下
合併所有聊天室
並排所有聊天室
{name} 的聊天室
離線，{time} 後恢復
此直播已結束
真實時間：{time}
正在等待直播載入…
正在修正同步…
正在收聽
正在對齊聲音…
已依聲音對齊
已對齊，但 {names} 不確定
這裡沒有清楚的共同聲音。直播依真實時間播放。請在他們一起說話時再試。
如果某個直播落後，請將它提前。變更立即生效。
聲音
{n} 秒
延後
提前
標記 {n}
已新增標記
還沒有標記。觀看時按 M 新增。
標記名稱
刪除
時間（時:分:秒）
前往
輸入時間，例如 1:30，最多 {time}
按一下畫面可放大範圍，按兩下可跳到該處。
顯示全部
從
到
資料夾
尚未選擇
選擇
下載
取消
請輸入正確的開始和結束，例如 1:30
此功能需要 ffmpeg，本裝置上找不到。
{n} 個檔案，約 {size} GB
請先選擇資料夾
正在下載…
完成：{files}
下載每個直播的片段
關閉
收聽 {name}
顯示或隱藏 {name} 的聊天室
搜尋聊天室
縮小文字
放大文字
最新訊息
傳送到：
合併成一個清單
分開
在 {name} 的聊天室發言
所有聊天室
共同直播
與同時直播的人一起觀看
與 {names} 一起
與 {names} 同時
{name} 和另外 {n} 人
按一下一起觀看
加入
僅相同遊戲
加入其他頻道，或追隨你喜歡的頻道，查看他們同時播了什麼。
你追隨的人當時都沒有直播。請加入其他頻道。
正在直播
最多可同時觀看 {n} 個直播
多畫面
更多
尋找分類
找不到分類
{n} 位追隨者
用愛心按鈕追隨頻道，或在此加入。
請先登入 Kick
在 Kick 上找不到
Kick 傳回錯誤 {n}
此錄影無法觀看，可能已刪除或僅限訂閱者。
此功能尚未支援 Kick
{name} 訂閱了頻道
{n} 個月
{name} 贈送了 {n} 個訂閱
{name} 兌換了：{what}
{name} 帶來了 {n} 名觀眾
連線已中斷
訊息未傳送
發生問題
此刻至少要有兩個直播在進行
此磁碟空間不足
實況主
管理員
創始訂閱者
訂閱者
贈送訂閱
已認證
機器人
語言
按 OK 查看選項
選擇要一起觀看的直播
請至少輸入 3 個字元
區域
僅音訊
返回直播
影片上的聊天
聊天高峰
從 {time} 繼續
繼續觀看
快
捲動
捲動彈幕
從頭開始
大
清單
中
聊天最活躍的時刻
下一個片段
此聊天沒有明顯高峰
正常
關閉
不透明度
原畫
播放 / 暫停
連續播放
上一個片段
畫質和音量
正在讀取整個錄影的聊天…
重播最後幾秒
重播 {n} 秒
已儲存：{name}
正在儲存…
顯示
慢
小
較小的檔案
文字大小
此頻道不保留直播錄影
無法播放此片段
上半部分
上方四分之一
整個畫面
活躍 {n} 倍
畫面更清晰
均衡
強
顯示卡會放大並銳化畫面。當直播解析度低於螢幕時效果最明顯。
此裝置太慢，無法改善畫面，因此已關閉
錄製
重複片段
稍後觀看
從稍後觀看中移除
已加入稍後觀看
已從稍後觀看中移除
已看過
跳轉按鈕
跳轉按鈕：{n} 秒
{n} 分鐘
後退 {n} 秒
前進 {n} 秒
放大畫面
Ctrl + 滾輪縮放，拖曳可移動
恢復完整畫面
提示我錯過的內容
從同一時刻繼續
跳到最新時刻
卡頓之後
平緩追上直播
開
從這裡開始
到這裡結束
停止重複
觀看錯過的 {n} 秒
你錯過了 {n} 秒。按 OK 觀看。
停止並儲存
開始錄製
開啟資料夾
你自己的頻道可無限錄製。其他頻道最多儲存 3 分鐘，因為 Kick 只允許保留自己頻道的錄影。
OK：放大，方向鍵：移動，返回：完成
{n} 分鐘後停止播放
翻譯
由 MyMemory 翻譯
關於 {name} 的備註
只有你看得到，僅保存在此裝置上。
聊天選項
停止表情動畫
合併重複訊息
朗讀訊息
將在瀏覽器中開啟
新增常用訊息
常用訊息
字詞或名稱
搜尋整個聊天
向前搜尋
向後搜尋
停止
從目前時刻開始。一小時的聊天約需 4 分鐘。
尚未找到
已搜尋到 {time}
翻譯服務今天的額度已用完
預測會花費頻道點數，因此請在 Kick 頁面上進行。
{a} 和 {b} 正在一起直播
同時觀看
開啟您複製的 Kick 連結？
開啟
我追隨的兩個頻道一起直播時通知我
當其中一個的標題提到另一個時
提示開啟我複製的 Kick 連結
複製後回到 Streamlign 時
瀏覽器中的按鈕
複製此內容，將其設為新書籤的網址，然後在任何 Kick 頁面上按下該書籤。
複製
已複製
與電視互相轉移追隨和設定
與電腦互相轉移追隨和設定
兩邊都不會刪除任何內容。
在電視上開啟設定並選擇同一項，會顯示一個代碼。兩台裝置必須在同一個家用網路中。
在電腦上的 Streamlign 中開啟設定，選擇同一項並輸入此代碼。完成前請保持此視窗開啟。
電視上的代碼
傳送到電視
從電視取得
顯示代碼
完成
已新增 {n} 個頻道
電視沒有回應。請檢查代碼，並確認兩台裝置在同一個網路中。
電視未連上家用網路
開播提醒
應用程式開啟時
應用程式關閉時也提醒
此應用程式未獲准傳送通知。請在電視設定中允許。
觀看
聲音最大
自動切換到聲音變大的直播
最熱烈的共同時刻
沒有在所有聊天室同時熱烈的時刻
共同時刻 {i} / {n}
正在讀取聊天室…
複製此刻的連結
連結已複製。在 Streamlign 中會在此刻開啟所有直播；在其他地方會開啟 Kick 上的錄影。
儲存為
每個直播一個檔案
一部影片，左右並排
一部影片，上下排列
合併的影片最長 {n} 分鐘
影片在此裝置上製作，可能需要幾分鐘。
一部影片，適合手機的直式
直播
不要聊天室
正在繪製聊天室…
正在製作影片…
請至少選擇一個
精彩時刻影片
每個時刻的長度
製作影片
總長度：{time}
精彩時刻
影片儲存工具 (ffmpeg)
合併、剪輯與縮小影片和剪輯片段。
已就緒
Streamlign 儲存與合併影片所需的免費工具。它來自 GitHub，即 ffmpeg.org 指向的版本。
取得 ffmpeg ({n} MB)
下載失敗。請檢查網路連線後再試一次。
用手機當遙控器
用同一個 Wi-Fi 下的手機相機掃描，或在手機瀏覽器中輸入此網址。
傳送
電視沒有回應。電視上的 Streamlign 開啟了嗎？
關閉
輸入文字搜尋，或貼上 Kick 連結
有朋友加入了
沒有使用此代碼的房間。請朋友重新開啟。
無法連線到房間。請檢查網路連線。
複製連結
房間裡的每個人都看到同一時刻。任何人都可以為所有人播放、暫停或跳轉。
加入
離開房間
連結已複製。你的朋友用 Streamlign 開啟它。
房間代碼
房間透過免費服務 ntfy.sh 運作。它只轉送關於目前時刻的加密訊息。
開啟房間
今天此房間的變更太多。請稍後再試。
和朋友一起看
你在房間 {code} 中
此應用程式的通知未獲允許。請在手機設定中允許。
手機不在家用網路中
字幕
此直播沒有字幕
字幕由 Kick 根據語音自動產生，因此會有錯誤。目前還無法辨識阿拉伯語。
擷取畫面
提高音量
音量最高 200%
{name} 在 {channel} 的聊天中提到了你
有人提到我時通知
當你在使用其他視窗而聊天中出現你的名字時，Windows 會發出通知
過往直播
重試
更多選項
OK：觀看 · 長按 OK：更多選項
最近搜尋
清除
頻道、分類和直播
正在一起直播
熱門分類
頻道
你追蹤的人現在都沒有直播
追蹤頻道後會優先顯示在這裡
一般
播放
手機和電腦
熱門直播的語言
開啟頻道
畫面和聊天
版面配置
尋找精彩時刻
你錯過了 {n} 秒。點按此處觀看。
左側
隱藏
自動
黑色
深色
紫色
白色
自訂顏色
綠色
靛藍
藍色
天藍
藍綠
翠綠
萊姆
琥珀
橘色
紅色
粉紅
銀色
徽章
表情符號
已開啟的直播
每秒 {n} 則訊息
正在測試…
暫停 10 分鐘
廣告
切換
Kick 暫時不提供聊天內容，稍後會重試。
隱藏 {name}
隱藏已離線的直播
填滿整個螢幕
畫面邊緣可能會被裁切
必須保留一個直播
{name} 此刻不在直播中
訊息已刪除
已封鎖
已被暫時禁言
顯示已刪除的訊息
只看 {name}
返回所有直播
播放報告
此裝置剩餘記憶體不多：僅繼續播放 {name}
播放已暫停：此裝置剩餘記憶體過少
`,
};

const INDEX = new Map(EN.map((k, i) => [k, i]));
const READY = {};
let lang = 'en';

export const LANGS = { ar: 'العربية', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', it: 'Italiano', 'pt-BR': 'Português (Brasil)', ru: 'Русский', pl: 'Polski', tr: 'Türkçe', gl: 'Galego', id: 'Bahasa Indonesia', ja: '日本語', 'zh-CN': '简体中文', 'zh-TW': '繁體中文' };

export function setLang(l) { lang = LANGS[l] ? l : 'en'; }
export const getLang = () => lang;

export function T(key, vars) {
  let s = key;
  if (lang !== 'en') s = (READY[lang] ||= lines(PACKS[lang]))[INDEX.get(key)] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

// for the check script
export const tables = () => ({ EN, ...Object.fromEntries(Object.entries(PACKS).map(([k, v]) => [k, lines(v)])) });
