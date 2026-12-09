# public/ · Static files

> Files the site serves as they are. Today that is the photography in [`images/`](images/README.md).

[← Back to the project README](../README.md)

| Folder | What's in it |
|---|---|
| [`images/`](images/README.md) | The three photos on the home page and their credits |

## How photos are used

Photos are **imported** in components (`import heroPhoto from "@/public/images/…"`) rather than linked by URL. Next.js then resizes them, serves modern formats and adds a blur placeholder automatically.

## Coming next

Favicon, app icons and the social preview image exist in the brand kit ([`assets/brand/logo-kit/`](../assets/brand/logo-kit/README.md)) and will be copied here when the site metadata is finished.
