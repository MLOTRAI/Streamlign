# Streamlign

Watch several [Kick](https://kick.com) streams **on one clock**. For Windows, Android phones and Google TV / Android TV.

When friends play together and each of them streams it, Streamlign finds the recordings that ran at the same time and plays them side by side, lined up to the same real moment. Seek in one and all of them follow, chats included.

**[Download](https://github.com/MLOTRAI/Streamlign/releases/latest)** · [العربية](docs/README.ar.md)

![Two streams of one match on one clock, each with its chat](docs/images/together.png)

| Best moments in one video | On the phone, and the phone as a remote |
|---|---|
| ![Choosing the best moments](docs/images/moments.png) | ![Categories, two streams together, remote control](docs/images/phone.png) |
| **Windows** | **Google TV** |
| ![Categories on Windows](docs/images/windows.png) | ![Categories on Google TV](docs/images/tv.png) |

## What it does

- **Watch together:** up to six recordings or live streams on one true-time clock, straight from Kick, nothing to download first.
- **Finds shared streams for you:** among the channels you follow, on any channel page, and under the title of a video ("With …", "Same time as …").
- **Every chat at once:** merged into one list, side by side, under each video, beside it, or at the sides. In recordings the chat is replayed at the right moment and stays when you seek.
- **Layouts:** grid, one large, one only, and three with chats around the videos.
- **Chat over the video:** as a clear list, or as comments that cross the picture.
- **Go back 30, 60 or 90 seconds** in a live stream and return by itself; jump to the moments when the chat was busiest, each with its picture and what people wrote.
- **Captions** where Kick makes them, in live streams and recordings, in the language and size you choose. Kick does not recognise Arabic speech yet.
- **Take a picture** of the video, or of all videos together, and make quiet streams **up to twice as loud**.
- **A notice** when someone mentions you in the chat while you are in another window (Windows).
- **After a stutter** it offers what you missed, or continues from the same moment, and catches up with live gently.
- **Repeat a part** of a recording, **zoom** into the picture (Ctrl + wheel, or the remote), and choose how far the skip buttons go.
- **Watch later**, and marks on the videos you have already watched.
- **Record** a live stream while watching it (Windows): your own channel without a limit, up to 3 minutes of others.
- **Clearer picture:** the graphics card enlarges and sharpens low-quality streams.
- **More in the chat:** search the whole chat of a recording and jump to the message, emotes of 7TV, BetterTTV and FrankerFaceZ, repeated messages merged, emotes without movement, messages read aloud. On Windows also: translate a message, private notes about people, ready messages, previews of links and Arabic fonts.
- **Together, further:** jump to the moment when every chat went wild at once, let the sound go by itself to whoever gets loud, share a link that opens all streams at the same moment, and save one video with every view side by side or one above the other (Windows). Saving videos needs the free ffmpeg; if you do not have it, one button in the program gets it (115 MB).
- **With friends:** start a room, send its link or code, and everyone sees the same moment; anyone can play, pause or skip for all. On Windows, phones and TV, together.
- **One calm look on TV and phone:** a front page with what you follow, streams that are live together and what you left unfinished; one bar of buttons in the player and everything else in a menu at the side. On the TV, OK plays and holding OK (or the menu key) shows more choices; on the phone, tap the three dots, and tap twice at the side of the picture to skip.
- **Your phone as the remote of the TV:** scan the code in the settings of the TV app; nothing to install. Type searches, paste links, seek and steer.
- **Videos to share:** the best moments of an evening in one video, found from the chats and chosen by you; and upright videos for phones with the streams and their chat, emotes included (Windows).
- **Finding and following:** clips by date, length or views; a notice when two channels you follow are live together; Kick links open in the program (`streamlign:` links, a bookmark button for your browser, links you copied). On the TV the lists renew themselves and it can tell you when a followed channel goes live, also while the app is closed.
- **Computer and TV:** move follows, videos kept for later and settings between both with a code shown on the TV. It goes straight from one to the other inside your home network, not encrypted, and never contains your Kick account.
- **Clips** play one after another, and can be saved in the quality you choose (Windows).
- **Search** channels, categories, titles and recordings; browse categories; follow channels without an account.
- **15 languages:** English, العربية, Deutsch, Español, Français, Galego, Bahasa Indonesia, Italiano, 日本語, Polski, Português (Brasil), Русский, Türkçe, 简体中文, 繁體中文. Right-to-left pages are supported.

| | Windows | Android phone | Google TV |
|---|:-:|:-:|:-:|
| Live streams, recordings, chats, layouts, shared streams | ✓ | ✓ | ✓ |
| Fine sync by comparing the sound | ✓ | ✓ | ✓ |
| Rooms with friends | ✓ | ✓ | ✓ |
| Save a clip of every stream, or one video with all views | ✓ (ffmpeg, by one button) | – | – |
| Copy a link to a shared moment | ✓ | opens them | opens them |
| Signing in and writing in chat | ✓ | – | – |

## Install

**Windows 10 or 11 (64-bit):** download and run `Streamlign-Setup-….exe`. It needs no administrator. It is not signed, so Windows may ask before it opens.

Without installing: extract `Streamlign-Windows-….zip` to a folder with a short path and run `Streamlign.exe`. Your settings are in the `data` folder beside it.

**Google TV / Android TV (Android 8 or newer):** download `Streamlign-TV-….apk` on a computer and install it with `adb install Streamlign-TV-….apk`, or open it on the TV with a file manager after allowing apps from unknown sources. Everything works with the remote: arrows and OK; Back hides the controls and then closes the player.

**Android phone or tablet (Android 8 or newer):** open `Streamlign-Android-….apk` on the phone and allow the installation. It is the same app as the one for TV; it shows itself for touch, upright or turned.

**Updates (from 1.1.0 on):** the program looks for a new version when it starts and offers it; one button downloads it, checks it, installs it and opens it again. Your settings stay. On the TV, Android asks once for permission to install. It can be turned off in the settings, where you can also look for a new version yourself.

## Build

Windows needs [Node.js](https://nodejs.org), [Rust](https://rustup.rs) and [Python 3](https://python.org):

```
npm install
npm run build:backend
npm run build:windows
```

The installer also needs [NSIS 3](https://nsis.sourceforge.io) and Pillow (`pip install pillow`): `npm run build:installer`.

The Android app (one file for phones and TV) needs only Python, a JDK (`JAVA_HOME`) and the Android SDK with build-tools and a platform (`ANDROID_HOME`): `npm run build:tv`.

`npm run check` makes sure that every text exists in every language. To correct a translation, edit `ui/strings.js` or `ui/locales/`.

| Where | What |
|---|---|
| `electron/kick.js`, `electron/kick-sync.js` | everything asked of Kick, and the shared clock; used by both versions |
| `ui/` | Windows pages; the synced player is shared with the TV |
| `tv/` | the Android app: a small shell, pages made for a remote, and `phone.css` for touch |
| `crates/` | local settings and statistics |

## Good to know

This is an **unofficial** program. It is not made, endorsed or supported by Kick. It uses the same public addresses as Kick's website, which may change without notice. It collects nothing and has no server of its own; besides Kick it reads emotes from 7TV, BetterTTV and FrankerFaceZ and asks GitHub for new versions. When you press Translate, the text of that one message goes to [MyMemory](https://mymemory.translated.net); pointing at a YouTube link asks YouTube for its title. A room with friends sends its notes (which recordings, which moment, playing or not) through the free service [ntfy.sh](https://ntfy.sh); they are encrypted with the code of the room, which the service never gets, but like every website it sees your internet address. The phone remote works inside your home network, unencrypted, and only while you have switched it on.

Most of the translations were made with the help of a machine; corrections are welcome.

## Licence

[AGPL-3.0](LICENSE). Streamlign is a modified version of [XtraPlus Desktop](https://github.com/razeNFR/XtraPlus-Desktop) by razeNFR; see [NOTICE.md](NOTICE.md) for what was changed.
