Background music is now configured in ONE place:

  src/config/media.config.js  ->  MEDIA_CONFIG.music

You can paste a Cloudinary public ID (e.g.
"happy-new-year-2027/audio/new-year"), a full https URL, or a file placed in
this /public folder (e.g. "audio/new-year.mp3"). An empty string means no
music is available and the app shows a gentle status message.

The old hard-coded /audio/new-year.mp3 lookup has been replaced by that config.
This folder is kept only for optional local audio files.
