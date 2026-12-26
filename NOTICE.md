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
- Own name, icon and colours. The updater is off, because it would install the original program.
- Data is kept in the `data` folder, and the graphics driver's settings are left alone.

Not made or endorsed by Kick or by the author of XtraPlus Desktop.
