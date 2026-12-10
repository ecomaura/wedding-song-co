# The Wedding Song Co.

Multi-page marketing site for a custom wedding song studio. Static HTML, CSS and vanilla JS.

**Pages:** `index`, `our-process`, `song-samples`, `packages`, `about`, `contact`

## Edit before launch
- **WhatsApp number:** search for `919999999999` and replace it in every `.html` file (country code + number, no `+`).
- **Images:** every grey-brown block labelled "placeholder" is a `.ph` element. Replace it with an `<img>`.
- **Audio:** add `data-src="path/to/song.mp3"` to any `.track` element. Without it, the player simulates playback.
- **Prices, testimonials, stats, team names:** all placeholder copy.

## Versioning
Assets are loaded with a version tag (`style.css?v=1.1.0`, `logo.svg?v=1.1.0`, `main.js?v=1.1.0`). Bump it on every page after changing CSS or the logo so browsers fetch the new file.
