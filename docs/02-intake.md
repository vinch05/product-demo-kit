# 2. Intake: what to ask

Look things up before you ask. You can usually answer the app, repo, feature routes, test accounts and existing copy yourself (see "Find it yourself" below). Ask the user only about decisions that are theirs, in one short message, and give a recommended default for each.

## Questions for the user

**Purpose and audience**
1. Who watches it: existing users, new customers, the internal team or prospects? *Default: existing users learning a new feature.*
2. Where will it be shown: a live demo presentation, the help centre, email onboarding or social? This sets length, captions and pacing. *Default: presentation and help centre, 1920x1080, captions on.*
3. What should viewers be able to do afterwards? One sentence, for example "turn on the add-on and send their first request".

**Content**
4. Is there an existing script, recording or deck? If so, keep its script almost word for word (ask before rewriting it).
5. Which feature, and where does it start and end? For example from "open the menu" to "use the data in the profile".
6. Which roles appear (for example admin and customer)? Do we show both sides?
7. Anything that must *not* appear: third-party branding, test-mode banners, pricing, real names or emails, unreleased UI?
8. Parts that can't be captured live (approvals that take days, phone-only steps): skip them, illustrate them, or fast-forward with a status change? *Default: show the real status screens, illustrate only the missing step and label it "Illustration".*

**Style**
9. Voice: male, female or no preference; calm and trustworthy, or upbeat? *Default: ElevenLabs "Eric" (smooth, trustworthy, American).*
10. Music: a quiet corporate bed, or none? *Default: a quiet bed that dips under the voice.*
11. Branding: the company logo on the title and end cards? An end-card call to action?

**Logistics**
12. Which environment and test accounts can I use? May I create test data there (a client, a request, a test card payment)? Can test emails go to the user's own plus-addresses?
13. Deadline, and whether you want a sample render before polishing.

## Find it yourself (don't ask)

- **App repo and branch:** find the app's repo locally. Check `git status`, the current branch and recent commits that touch the feature.
- **Feature code:** grep for the feature name. List the routes, pages and dialogs, and read the UI copy in the components so on-screen text and narration match.
- **Environment:** confirm the app points at a test or staging environment before capturing. Never print secret values.
- **Test accounts:** use a test login from the team's vault, saved as `CAPTURE_EMAIL` / `CAPTURE_PASSWORD` in `.env.local`. Never print credentials.
- **Existing demo video:** run `npm run transcribe -- <old-video.mp4>`. It writes a timestamped transcript and one frame every 5 s to `plans/_reference/<name>/`, so you can see the screens and the problems to fix.
