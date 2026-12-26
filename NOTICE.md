# Streamlign

A modified version of **XtraPlus Desktop** by razeNFR, https://github.com/razeNFR/XtraPlus-Desktop
(based on commit 9ca01399, version 0.3.8). Modified in December 2026.

Licensed under the GNU Affero General Public License v3.0, like the original. The full text is in `LICENSE`.
If you give this program to others, give them this source code too.

Main changes:
- All stream, recording, clip, search and chat data comes from Kick instead of Twitch (`electron/kick.js`).
- A page for watching several recordings on one clock (`electron/kick-sync.js`, `electron/kick-align.js`, `ui/kick-sync.js`, `ui/kick-sync.css`).
- An app for Google TV and Android TV (`tv/`), which uses the same Kick code and synced player.
- The added parts are translated into every language of the original (`ui/strings.js`).
- Own name, icon and colours. The updater looks at the releases of Streamlign, installs without questions and can renew a copy that was only extracted; the TV app has one of its own.
- Data is kept in the `data` folder, and the graphics driver's settings are left alone.

Not made or endorsed by Kick or by the author of XtraPlus Desktop.

`ui/kick-upscale.js` follows the EASU and RCAS steps of AMD FidelityFX Super Resolution 1.0, rewritten for WebGL:

> Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved.
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
