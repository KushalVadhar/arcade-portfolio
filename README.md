# Kushal Vadhar · Arcade portfolio

[Visit the portfolio](https://kushalvadhar.github.io/arcade-portfolio/) · [Recruiter view](https://kushalvadhar.github.io/arcade-portfolio/#profile) · [Try the Nexus AI example](https://kushalvadhar.github.io/arcade-portfolio/#work/nexus-ai)

[![Kushal Vadhar, Software Developer & Flutter Developer](assets/preview.jpg)](https://kushalvadhar.github.io/arcade-portfolio/)

I'm a software developer building Flutter apps for Android, iOS and the web. This portfolio takes you from a rooftop to a nighttime mailbox, with six projects along the way.

## Pick a skyline

[Sakura](https://kushalvadhar.github.io/arcade-portfolio/) · [Sunset](https://kushalvadhar.github.io/arcade-portfolio/?scene=sunset) · [Moonrise](https://kushalvadhar.github.io/arcade-portfolio/?scene=moonrise)

The rooftop opens in Sakura. Use the scene icons beside Play or tap the sun, moon or mountain to change the view. Tap the open sky for petals, fireworks or stars. Pet the rooftop cat for a wallpaper of your current view. The scene also changes the sky in Neon Rush.

Tap the developer under the 1P marker to open my [player card](https://kushalvadhar.github.io/arcade-portfolio/#card). Flip it for a portfolio QR code or save my contact details. You can also reach it from Recruiter view.

## How it works

- The city moves in layers as you scroll. The pixel train travels across two independently drawn skylines. Both are painted once on small canvases. Reduced motion keeps the scenes still.
- Recruiter view collects results, work samples, a résumé and email in one place. Each project has a link you can share or open directly.
- The Nexus AI sample lets you inspect the input, a cleanup step and a simulated review. It runs locally without an API key.
- Contact me opens a draft in your preferred email app. You can also copy the draft into webmail. The site has no form backend or analytics.
- Neon Rush is an optional racing game with a perspective camera and a local high score.

## Preview

Run `python -m http.server 4173 --bind 127.0.0.1` in this folder and visit [localhost](http://127.0.0.1:4173). No package installation or build is needed. All images and fonts are local.

## Publish

GitHub Pages serves the root of `main`. Keep the files together, including the `assets` directory and font licenses. For another host, update the social preview URL in `index.html`.

## Edit

- `index.html` contains the profile, availability, work history, skills and contact links.
- `portfolio.js` contains the six project descriptions, links, pixel cover designs, navigation and optional sounds.
- `nexus-preview.js` and `nexus-preview.css` implement the interactive workflow example.
- `style.css` controls layout, typography, motion preferences and the 3D cartridge interaction.
- `rooftop.js` and `rooftop.css` handle the scene switcher, weather and cat. The page loads only the selected rooftop artwork, and the scene travels with shared links.
- `player.css` styles the player card. The portrait and QR code load when the card opens. If you change the site address, update `assets/profile-qr.svg` and `assets/Kushal-Vadhar.vcf` too.
- `game.js` runs Neon Rush. Move with the arrow keys, A and D, or the on-screen buttons. Press Space to pause and Escape to close. The best score stays in browser storage.
- `assets/Kushal-Vadhar-Resume.pdf` is a one-page public résumé with email, LinkedIn and GitHub contact links. Replace it under the same name to update the download.

## Credits

Project information and the [Nexus screenshot](https://github.com/KushalVadhar/nexus-ai) come from my public repositories and résumé. The rooftop scenes and player card are original AI-generated illustrations. Press Start 2P and Space Grotesk are distributed under the SIL Open Font License.
