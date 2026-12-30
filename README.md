# colinmarsch.ca

A minimal Jekyll site published with GitHub Pages.

## Add a blog post

From the repository root, run:

```sh
script/new-post "My post title"
```

This creates a dated Markdown file in `_posts`. Update its tags, replace the placeholder text, and commit it. The opening paragraph automatically becomes the homepage summary, so no separate excerpt is required. Reading time is estimated automatically from the full post at 200 words per minute, rounded up to at least one minute.

You can also copy `_templates/post.md` manually and name it using the format `YYYY-MM-DD-post-title.md`.

## Search and social previews

Every post automatically gets a canonical URL, search description, Open Graph
and Twitter/X sharing metadata (title, description, image and article details),
and an entry in the Jekyll-generated XML sitemap. The sitemap is linked from
`robots.txt`. No extra step is required when publishing a post.

By default, the description comes from the opening paragraph and the image is
the site's branded 1200 × 627 social card. To customize an individual preview,
add any of these optional fields to the post's front matter:

```yaml
description: "A concise, specific summary for search and social previews."
image: /images/my-post-social-card.png
image_alt: "A useful description of the preview image."
```

Use a public PNG or JPEG (ideally 1200 × 627 pixels) for custom preview images.
To exclude a page from search and the sitemap, set `sitemap: false` in its front
matter. Existing post permalinks remain unchanged.

## Article navigation

Post tags link to automatically collected articles on `/topics/`. Posts with
three or more section headings (`##`, `###`, or `####`) get an automatic,
linked table of contents in a sticky sidebar on wide screens (inline on
narrow screens). The current section is highlighted and earlier sections
fade as the reader scrolls. Fenced code blocks receive a copy
button. The enhancements activate in the browser; articles remain readable
without JavaScript. No extra front matter or authoring steps are needed.
