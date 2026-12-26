# Streamlign

Watch several [Kick](https://kick.com) streams **on one clock**. For Windows and for Google TV / Android TV.

When friends play together and each of them streams it, Streamlign finds the recordings that ran at the same time and plays them side by side, lined up to the same real moment. Seek in one and all of them follow, chats included.

**[Download](https://github.com/MLOTRAI/Streamlign/releases/latest)** · [العربية](docs/README.ar.md)

![Categories on Windows](docs/images/windows.png)
![Categories on Google TV](docs/images/tv.png)

## What it does

- **Watch together:** up to six recordings or live streams on one true-time clock, straight from Kick, nothing to download first.
- **Finds shared streams for you:** among the channels you follow, on any channel page, and under the title of a video ("With …", "Same time as …").
- **Every chat at once:** merged into one list, side by side, under each video, beside it, or at the sides. In recordings the chat is replayed at the right moment and stays when you seek.
- **Layouts:** grid, one large, one only, and three with chats around the videos.
- **Search** channels, categories, titles and recordings; browse categories; follow channels without an account.
- **15 languages:** English, العربية, Deutsch, Español, Français, Galego, Bahasa Indonesia, Italiano, 日本語, Polski, Português (Brasil), Русский, Türkçe, 简体中文, 繁體中文. Right-to-left pages are supported.

| | Windows | Google TV |
|---|:-:|:-:|
| Live streams, recordings, chats, layouts, shared streams | ✓ | ✓ |
| Fine sync by comparing the sound | ✓ (needs [ffmpeg](https://ffmpeg.org)) | by hand |
| Save a clip of every stream | ✓ (needs ffmpeg) | – |
| Signing in and writing in chat | ✓ | – |

## Install

**Windows 10 or 11 (64-bit):** download and run `Streamlign-Setup-….exe`. It needs no administrator; to update, run the newer one, and your settings stay. It is not signed, so Windows may ask before it opens.

Without installing: extract `Streamlign-Windows-….zip` to a folder with a short path and run `Streamlign.exe`. Your settings are in the `data` folder beside it; to update, replace everything except `data`.

**Google TV / Android TV (Android 8 or newer):** download `Streamlign-TV-….apk` on a computer and install it with `adb install Streamlign-TV-….apk`, or open it on the TV with a file manager after allowing apps from unknown sources. Everything works with the remote: arrows and OK; Back hides the controls and then closes the player.

## Build

Windows needs [Node.js](https://nodejs.org), [Rust](https://rustup.rs) and [Python 3](https://python.org):

```
npm install
npm run build:backend
npm run build:windows
```

The installer also needs [NSIS 3](https://nsis.sourceforge.io) and Pillow (`pip install pillow`): `npm run build:installer`.

The TV app needs only Python, a JDK (`JAVA_HOME`) and the Android SDK with build-tools and a platform (`ANDROID_HOME`): `npm run build:tv`.

`npm run check` makes sure that every text exists in every language. To correct a translation, edit `ui/strings.js` or `ui/locales/`.

| Where | What |
|---|---|
| `electron/kick.js`, `electron/kick-sync.js` | everything asked of Kick, and the shared clock; used by both versions |
| `ui/` | Windows pages; the synced player is shared with the TV |
| `tv/` | the TV app: a small Android shell and pages made for a remote |
| `crates/` | local settings and statistics |

## Good to know

This is an **unofficial** program. It is not made, endorsed or supported by Kick. It uses the same public addresses as Kick's website, which may change without notice. It collects nothing and has no server of its own; besides Kick it reads emotes from 7TV.

Most of the translations were made with the help of a machine; corrections are welcome.

## Licence

[AGPL-3.0](LICENSE). Streamlign is a modified version of [XtraPlus Desktop](https://github.com/razeNFR/XtraPlus-Desktop) by razeNFR; see [NOTICE.md](NOTICE.md) for what was changed.
