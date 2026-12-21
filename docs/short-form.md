# What makes a short promo work

The research behind the [short-form-video skill](../.claude/skills/short-form-video/SKILL.md) and the layouts in `src/kit/short.tsx`. Checked December 2026.

**How far to trust it:** most figures come from the platforms, which sell video ads, and they measured ads, not ordinary posts. LinkedIn's data is from 2021. Use them to pick a starting point, then watch your own numbers.

## What the platforms report

| Finding | Source | What we do |
|---|---|---|
| Put the proposition in the first 3 seconds and the hook in the first 6. 90% of ad recall impact comes within 6 seconds. | [TikTok help](https://ads.tiktok.com/help/article/creative-best-practices?lang=en), [TikTok Creative Codes](https://ads.tiktok.com/business/library/Creative_Codes_ENG.pdf) | The problem is readable on frame 1. The product and its result appear by about 3 s. |
| Suspense early in a story went with 16% more watch time, and surprise with 1.7× view-through. | TikTok Creative Codes (Lumen, 2021) | Open on a tense moment and hold back the turn. |
| For awareness, 15 seconds or less did best. GIFs and very short loops were often the weakest, because they had no story. Product demos did best further down the funnel, up to 45 s or more. | [LinkedIn video ads guide, 2021](https://business.linkedin.com/content/dam/me/business/en-us/amp/marketing-solutions/pdf/Fundamental_Strategies_Video_Ads_LinkedIn_EMEA-Research_24Feb2021.pdf) | 12–15 s with a full story. The narrated demo is the follow-up. |
| 79% of LinkedIn videos are watched with the sound off. Over 75% of Instagram Reels views have sound on. | LinkedIn guide, 2021; [Meta, 2024](https://developers.facebook.com/blog/post/2024/11/07/unlock-the-power-of-reel-ads/) | The text tells the whole story, and the music still earns its place. |
| Keep the bottom 35% of a 9:16 video free of text and logos. | [Meta Reels ads](https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads) | This is for paid ads. For ordinary posts we use more of the screen, about y 190 to 1500 of 1920. For a Reels ad, set `middle` in `src/kit/short.tsx` to about 720 and make the card shorter. |
| Get to the point fast, frame tightly, show the brand or product from the start, and end on one clear action. | [YouTube ABCDs](https://support.google.com/google-ads/answer/14783551?hl=en) | Small logo from frame 1, close-ups instead of full screens, one call to action. |
| Keep branding subtle in the opening seconds so it doesn't weaken the hook. | TikTok Creative Codes | No logo intro. The full logo waits for the end card. |

## Advice from people who make these

This is opinion from video companies, not data, but they agree with each other.

- Open on the pain in the viewer's words, not on "We're excited to announce" ([Advids](https://advids.co/blog/saas-social-launch-video-blueprint)).
- "Don't be clever. Be direct." Sell the outcome, and don't settle for "Learn more" ([Yans Media](https://www.yansmedia.com/blog/saas-feature-announcement-video)).
- Show one use case. Every word should be readable in a phone screenshot ([Hera](https://hera.video/blog/b2b-saas-feature-announcement-video-guide)).

## Our own rules of thumb

These come from making the videos, not from a study:

- 7 words or fewer per beat, about 3.5 words a second plus half a second. TikTok suggests a faster 5–10 words a second, but our viewers are also reading a screen.
- Small app text is unreadable on a phone. Enlarge the one fact that matters as a note card.
- A narrated 60-second version works at about 135–145 words, with pauses left for the music. LinkedIn's data puts product demos of up to 45 s or more in the "considering it" stage, so use it as the follow-up to the short one.
- Land the cuts and the reveal on the beat of the music.

## Not settled

- **Safe areas differ by app, and between ads and ordinary posts.** Our phone layout suits ordinary posts, not Reels ads. Buttons on the right can still cover the edge of the product card. Preview the upload before posting.
- **No source gave an ideal number of cuts or a minimum text size.**
