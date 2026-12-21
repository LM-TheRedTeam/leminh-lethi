OUR FOREVER — Wedding Journal
Website: https://lm-theredteam.github.io/leminh-lethi/
Public memories, not invitations. Keep all approved wishes in the existing Google Sheet.

ALBUMS
Add photos to the following folders under album/:
  proposal/             Ảnh cầu hôn
  studio/               Ảnh cưới
  vu-quy/               Lễ Vu Quy
  thanh-hon/            Lễ Thành Hôn
  family/               Gia đình & bạn bè
  behind-the-scenes/    Hậu trường
Existing loose photos remain in Ảnh cưới unless their filename includes PROPOSAL.
GitHub Pages automatically builds album-list.json. For local preview, run CapNhatAlbum.ps1.
OptimizeAlbum.py optionally creates WebP previews. It backs up large originals before resizing.
Only categories with real photos are displayed. Event sections show actual event photos once added.

VIDEO & PHOTO SUBMISSIONS
Edit journal-config.js:
  video: relative path to a real MP4 (e.g. assets/wedding-highlights.mp4)
  videoPoster: optional photograph path
  photoUploadUrl: authorized HTTPS link to a private submission form
Sections are hidden until their assets or destination are configured. Do not publish unapproved guest photos or a public upload folder.

GUESTBOOK
The existing Google Apps Script web app and approval flow are unchanged. Guestbook.gs is a source reference.
No need to redeploy or change the spreadsheet. Never place private credentials or guest lists in public repository.

SHARING
assets/journal-share.jpg is the 1200x630 sharing cover. Social platforms can cache older previews.
The same public link works without guest query parameters.

PRIVACY
Legacy invitation config and QR files are removed from the current published tree. They may remain in Git history or external caches. Do not publish guest aliases or financial details.
