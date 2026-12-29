# PLUG · Event Discovery

Team 75 · Stella Moumtzi (3220127) and Anais Farchat (3220280)

Find an event you like, save it for later, or make plans with a friend. PLUG recommends events near you and can suggest a buddy for a specific event.

**[Download the standalone app](https://github.com/Styliani04/PLUG-Event-Discovery/raw/refs/heads/main/index.html)** · [Navigation](#find-your-way-around) · [Recommendations](#how-event-recommendations-work) · [Planning](#save-attend-or-share-an-event) · [Buddies](#find-an-event-buddy) · [Hosting](#create-or-edit-an-event) · [Help](#quick-help) · [Models and data](#behind-the-scenes)

## Get started

1. Download **index.html** using the link above. You can also open [index.html](./index.html) on GitHub and select **Download raw file**. If you have the project ZIP, extract it first.
2. Open the downloaded file in your browser. The app and both trained models run inside this file. You can skip the developer setup.
3. Choose **Log in → Continue with demo profile** to explore as Alexandra Papadopoulou, a fictional user in Athens. You can skip the password field for this option. Or choose **Plug me in** on the welcome screen to create your own local profile.
4. Tap **Explore → Recommended**. Open the top pick, read why it matched, and tap **Save**. Use the back arrow, then open **Profile** and scroll down to **Saved** to find it again.

### Explore Greece

The 17 built-in profiles use Greek names. The fictional catalog covers **Athens, Thessaloniki, Kavala, Xanthi, Patra, Ioannina, Volos, Xania, Larissa, Heraklion, Kalamata, Rhodes, Corfu, Rethymno, Alexandroupoli and Nafplio**.

Try **Explore → All events** and search for **Ioannina** to find the night market beside Lake Pamvotida, or **Xania** for a kalitsounia cooking workshop. Search and recommendations also recognize **Chania** and **Patras**, as well as Greek spellings such as **Χανιά** and **Αθήνα**. The interface stays in English.

> **Using the demo safely**
>
> Use fictional details and a test password. Anyone using the same browser can open a local profile. The built-in events and conversations are simulated. **I'm going** adds a plan to your PLUG calendar. For tickets or reservations, follow the organizer’s instructions under **How to attend**.

## Find your way around

Use the four tabs at the bottom of the screen. On a computer, PLUG keeps the same mobile layout centered in a 480-pixel column.

| Tab | What you can do |
| --- | --- |
| **Home** | Check upcoming plans, friends’ activity and the attending calendar. Tap the bell for reminders and organizer updates, or **Create an event** to host one. |
| **Explore** | Switch between **Recommended** and **All events**. Search by title, venue or city, pick a category, or tap the sliders beside the search box for date, location and price filters. |
| **Matches** | Reopen conversations, choose **New chat** to message a friend, or use **Find friends** to search the community. |
| **Profile** | Edit your interests, photos and preferences. Scroll down for **Upcoming**, **Saved** and **Event history**. You can also manage friend requests, change the theme and control buddy discovery. |

Tap your picture in the top-right corner of **Home** or **Explore** to open your profile.

## How event recommendations work

PLUG starts with events in your profile’s city or district. It leaves out events that have ended, events you host, plans you’ve already joined and listings you marked **Not interested**. A search or location filter can bring in other cities.

| What you see | How PLUG chooses it |
| --- | --- |
| **Top pick for you** | The highest-ranked eligible local event, with a match percentage and a short explanation. The top pick can appear even if its score is below 40%. |
| **More picks for you** | The remaining eligible events with a score of **40% or higher**. Each shows its percentage. If none qualify, tap **Browse all events**. |
| **All events** | Every current listing, including lower matches, other cities, dismissed events and events you’ve joined or created. This view and the details you open from it hide match percentages. |

### How profile preferences and Explore filters work together

**Your profile influences match scores. Explore filters decide which events you see.** Applying a filter leaves your saved preferences and the match percentages unchanged.

Set your usual **Event budget** under **Profile → Edit → Recommendation preferences**. PLUG lowers the score of events over that budget, but a strong match can still appear. For a strict price limit, tap the sliders in **Explore** and enter a maximum under **Price range → Max**. Leave **Min** empty to include free events.

| Profile budget | Explore Max | What you’ll see |
| --- | --- | --- |
| Free | €5 | Free events and events up to €5 can appear. Paid events still score lower than they would with a higher profile budget. |
| Up to €10 | €0 | Only free events can appear. Even a €5 event with a 99% match is hidden. |

The same applies to interests. If you like music but select **Sports** in Explore, you’ll see only sports events. Your music preferences still contribute to each match score.

**Recommended** filters the picks that already qualify. If you want every listing that fits your filters, switch to **All events**. Tap **Clear Filters** to remove the price limit and reset the search, category, date and location.

### What does a match percentage mean?

A **75% match** means the model estimates a 75% chance of a save or an **I'm going** action for a profile like yours in the simulation. The model learned from synthetic activity. It cannot tell you whether you’ll enjoy the event or whether tickets are available.

PLUG compares your interests, favorite categories, bio and event-going style with the listing. It also considers location, price, budget, start time and popularity. Saving a concert or joining one can raise the scores of other music events. Dismissing a concert can lower them.

PLUG recalculates scores in your browser as you use the app. It checks the 40% cutoff before rounding the number you see. If the list feels too short, switch to **All events** to see what else is available.

### Why can a lower percentage appear first?

PLUG makes room for variety. After choosing each event, it temporarily lowers the ranking priority of categories used in the last two positions. The percentages stay the same.

For example, suppose these are the only four eligible events near you.

| Event | Match | Where it appears |
| --- | ---: | --- |
| Jazz concert | 86% | **Top pick for you** |
| Pottery workshop | 59% | First under **More picks for you**, bringing in a different category |
| Indie concert | 75% | Next under **More picks for you**, since music was just featured |
| Film screening | 32% | Available in **All events** |

### Personalize your picks

- **Try a different city.** Open **Profile → Edit**, change **City** from Athens to Thessaloniki, tap **Done**, and return to **Explore → Recommended**. Compare the venues and reasons for the top pick. Change the city back whenever you like.
- **Set your usual budget and start time.** Open **Profile → Edit → Recommendation preferences**. For a one-time price limit, use [Explore filters](#how-profile-preferences-and-explore-filters-work-together).
- **Hide or restore a suggestion.** Open an event and tap **Not interested**. To undo it, find the event in **All events**, open it and tap **Restore recommendations**.
- **Rate past plans.** In **Profile → Event history**, open an event you attended. One or two stars count as negative feedback, three as neutral, and four or five as positive. The model uses the stars to rank similar events. Your written review stays private to the local profile.

## Save, attend or share an event

| If you want to… | What to tap |
| --- | --- |
| Keep an idea for later | Tap the heart on a card or **Save** in the details. Find it under **Profile → Saved**. Tap **Saved** in the event details to remove the bookmark. |
| Add a plan | Check **How to attend** for organizer instructions and schedule conflicts. Tap **I'm going**. The event appears in **Home → Attending calendar** and **Profile → Upcoming**. |
| Change your mind | Open the plan and tap **Going** to remove it from your PLUG schedule. Handle any external reservation directly with the organizer. |
| Add it to another calendar | After joining, select **Add to Google Calendar** and save the event there. |
| Invite friends | Select the share icon or **Invite friends**. Choose friends to add the event to their demo chats, or expand **Copy an invitation for another app** to copy the details. |

## Find an event buddy

1. Open a current event with buddy discovery enabled and tap **I'm going**.
2. Tap **PLUG ME IN → Start swiping people**. The sliders let you filter by age and interests.
3. Swipe left to pass or right to connect. You can also use the **×** and **✓** buttons. A right swipe simulates a mutual match in this demo.
4. Choose **Start Chatting**. Return to the conversation later through **Matches**.

**Estimated fit** comes from a second model. It compares shared interests, favorite categories, city, the event’s start time against both people’s preferences, and preferred group size. Change **Profile → Edit → Recommendation preferences → Buddy plans** to try one-on-one, small group or open group suggestions. A fit score cannot confirm someone’s availability or interest.

**Find friends** is a separate community search. You can use it without joining an event.

## Create or edit an event

1. From **Home**, tap **Create an event**. Enter the title, category, date and start time, then tap **Continue**.
2. Add the venue, city and price. Enter `0` for free entry. Use **How to attend** to explain walk-ins or reservations and **Organizer link** for an optional HTTPS link. Choose whether to allow buddy discovery.
3. Review the listing and tap **Publish event**. Other local profiles using the same browser and file can find it in **All events**.
4. To make changes, open **Profile → Upcoming**, select your event and tap **Manage event**. Review your edits and choose **Save changes**. **Delete this event** asks for confirmation and permanently removes the listing.

To try organizer alerts, save the event from a second local profile. Switch back to the creator, change the venue, then sign in as the second profile and tap the **Home** bell. You’ll see the previous and updated venue. A removed listing generates a cancellation notice.

## Quick help

| Question | What to check |
| --- | --- |
| Why do I see only one pick? | Only the top pick can appear below 40%. Try **All events**, clear your search and filters, or check **Profile → Edit → City**. |
| Where did my top pick go? | Searches and filters show a results list. Clear the search, select **All** in the category row, reset any filters and choose **Recommended**. Joined events move to **Upcoming**. |
| Why is **PLUG ME IN** missing? | Check **Profile → Settings → Buddy discovery**, confirm you selected **I'm going**, and check that the organizer allows buddy discovery. |
| How do I return to my profile? | Open the same file in the same browser and select **Log in** with the email you used at signup. The default demo email is `alex@example.com`. Use **Profile → Log out** to switch profiles. |
| Why are some pictures missing? | External photos and fonts need internet access. Alexandra’s illustrated avatar and both models are embedded in the file. Some managed browsers also restrict local files or storage. |

### What stays on this device

- **Plans and conversations.** Saves, plans, reviews, messages, shared cards, matches, unread status, conversation order and swipe history are stored per profile. Chats stay in the demo. There is no remote delivery or cross-device sync. Clearing browser data or moving the HTML file can make saved activity unavailable.
- **Event dates.** The 187 sample listings recur on a rolling 43-day schedule. PLUG checks the date on launch, when the window regains focus and every 30 seconds. Each edition has its own ID, so past plans and reviews stay attached to the original date. Events you create keep their chosen dates.
- **Organizer notices.** PLUG tracks events you save, join or share with a group. It compares the latest listing with the last version your profile saw. Multiple edits appear together, and the 40 most recent organizer notices stay in the app. No emails or remote push notifications are sent.

## Behind the scenes

[Developer setup](#optional-developer-setup) · [Synthetic data](#1-generate-synthetic-data) · [Model results](#2-train-and-evaluate) · [Architecture](#3-connect-the-models) · [Interface checks](#4-interface-checks-and-fixes) · [Known limitations](#remaining-limitations-and-work-attempted)

The original [AI Studio mockup](https://plug-mockup.ai.studio) and [Part 2 evaluation](PLUG_Prototype_Evaluation_Report.pdf) document the earlier prototype.

## Optional developer setup

To edit the source or run the checks below, use Node.js 24 and run these commands from the repository root.

```sh
cd PLUG
npm install
npm run dev
```

Open http://localhost:3000. After changing the code or retraining, run `npm run standalone` inside PLUG. This rebuilds the app and replaces the root HTML snapshot with the latest code and model weights.

## 1. Generate synthetic data

[Download the synthetic event dataset as CSV](https://github.com/Styliani04/PLUG-Event-Discovery/raw/refs/heads/main/PLUG/model/interactions.csv) · 48,000 rows · about 30 MB

The [CSV file](PLUG/model/interactions.csv) contains one row per user and candidate event. The `profile_` and `event_` columns preserve the original fields. Lists and history use JSON inside CSV cells. The `split` column identifies training or test users and `action` is the outcome. Both training commands regenerate this export from the compressed source.

From PLUG, run `npm run generate` to regenerate the dataset and fit the model. [The generator](PLUG/model/train.ts) uses seed 7501. [The dataset](PLUG/model/interactions.jsonl.gz) contains gzip-compressed JSON Lines. Each line records a synthetic user number, profile, prior history, candidate event and outcome.

There are 3,000 users with 16 distinct candidates each, giving **48,000 exposures**. Outcomes include 40,853 skips, 4,664 saves and 2,483 Going actions. The generator samples related categories and hobbies, local and distant events, zero to five prior interactions, different budgets and preferred times. It varies prices, dates, distances and crowd sizes across 187 example listings in 16 Greek cities, including 160 local editions of ten activity types. Profiles with similar preferences can make different decisions because the simulation also varies willingness to travel, enthusiasm and availability.

The [feature code](PLUG/src/features.ts) is shared by training and inference.

| Inputs | How they affect ranking |
| --- | --- |
| Favorite categories, interests, custom interests | Direct category matches and keyword overlap with title, category, tag, venue and description |
| Bio and event-going style | Count of shared words of at least five characters, capped at two |
| Profile city, event location and sample distance | City or area match and proximity within that location |
| Ticket price and optional budget | Price, free entry and whether the price exceeds budget |
| Date, start time and preferred time | Weekend and morning, afternoon or evening fit. Afternoon starts at noon and evening at 18:00 |
| Buddy count | Log-scaled popularity |
| Earlier saves and plans | Similar saves and plans, dismissals and the direction of previous ratings. One or two stars is negative, three neutral and four or five positive |

Event IDs link activity and exclude the candidate from its own history. Date and hosting status control eligibility. Names, usernames, email, passwords, photos and age are excluded from training and scoring. End times and display labels are used for presentation. No real user records were used to train the model.

## 2. Train and evaluate

Run `npm run train` inside PLUG to fit logistic regression from the included dataset and rewrite [weights.json](PLUG/src/weights.json). Training starts with zero weights and makes 35 passes using stochastic gradient descent with a decreasing learning rate. A save or Going counts as positive. A skip counts as negative.

Training uses 2,400 users (38,400 rows). Evaluation uses 600 different users (9,600 rows). Both splits share event templates. A [random forest](PLUG/model/forest.ts) uses 20 bootstrap trees, maximum depth seven and five random features per split. The constant baseline predicts the training engagement rate and keeps randomized input order for ties.

![Precision at three and log loss for event models](PLUG/model/comparison.svg)

| Event model | Precision at 3 ↑ | Log loss ↓ |
| --- | ---: | ---: |
| Constant | 14.33% | 0.4131 |
| Random forest | **44.22%** | 0.2972 |
| Logistic regression | 44.17% | **0.2887** |

Logistic regression powers the app because it achieved the lowest log loss. The random forest found one more positive example across the 1,800 top-three positions. The overall held-out positive rate was 14.45%. These scores evaluate the underlying event models before display filters and diversity adjustments. The same holdout informed selection. The simulator and models share signals, so the results do not establish accuracy on real people or unseen catalogs.

### Buddy model

The training script separately samples six possible introductions per synthetic profile, within each split. The 18,000 pairs are generated in memory from the saved profiles. Outcomes are probabilistic and simulated. A second logistic regression learns from 14,400 pairs using shared interests, favorite categories, same city, event start time relative to each person's preference and group style. On 3,600 held-out pairs its log loss was **0.3881** against **0.4644** for a constant prediction. [Pair features](PLUG/src/buddy.ts) and [learned weights](PLUG/src/buddyWeights.json) power the swipe order. Compatibility estimates never imply consent or actual attendance.

### Classification on held-out users

| Model | Precision | Recall | F1-score | ROC-AUC |
| --- | ---: | ---: | ---: | ---: |
| Event constant | 0.0000 | 0.0000 | 0.0000 | 0.5000 |
| Event random forest | 0.7015 | 0.2322 | 0.3489 | 0.8631 |
| **Event logistic regression** | **0.6441** | **0.3562** | **0.4587** | **0.8684** |
| Buddy logistic regression | 0.6552 | 0.2409 | 0.3523 | 0.7667 |

[Full evaluation results](PLUG/model/metrics.json) are regenerated by training. For classification, scores of 0.50 or higher predict a positive outcome (engagement or a simulated positive introduction). Precision measures how many predicted positives were correct. Recall measures how many actual positives were found. F1 is their harmonic mean. The constant event model predicts no positives at this threshold, so precision and F1 are reported as zero.

ROC-AUC measures how often a positive example outranks a negative one across thresholds, giving ties half credit. The event model ranks well but catches only 35.62% of positive actions at the 0.50 cutoff. Explore uses a separate 40% display cutoff for additional picks. Precision at 3 measures the share of positive actions among each user's three highest-ranked candidates.

## 3. Connect the models

![Offline training exports two sets of weights to index.html. Browser inputs drive event and buddy scoring, and feedback updates rankings.](PLUG/model/architecture.svg)

[Open the architecture diagram](PLUG/model/architecture.svg)

[Event ranking](PLUG/src/recommend.ts) scores eligible events in the browser. The default feed uses city or district matches. Explore also supports explicit searches across cities. Events that have ended, events you host, dismissed events and events you have joined leave the recommendation pool. Events from the two most recently displayed categories receive a temporary ranking penalty to vary the list. Percentages still show the underlying model estimate of simulated engagement. Explanations identify matching signals.

The 40% cutoff applies to the unrounded model score before any category adjustment. The best local event stays visible even below 40%. If there are no other qualifying picks, you can switch to **All events**. Searches and filters narrow the selected feed. All events also hides match percentages on event details.

We checked the cutoff using the 600 held-out synthetic profiles. For each profile we removed its highest-scoring local candidate and compared the remaining local candidates before and after the cutoff. The share saved or marked Going rose from 478 of 2,620 (18.2%) to 140 of 274 (51.1%). Only 202 profiles retained an additional pick. These figures describe the sampled candidates. The full catalog may produce different results. The 50% threshold in the classification report is separate.

Scores refresh when the profile, saves, plans, ratings or dismissals change. Model weights stay fixed until retraining. The training dataset stays outside the production bundle. Buddy suggestions use the separate pair model after accounting for age, interests, blocked and previously seen profiles. People search retains the original rule-based sorting.

## 4. Interface checks and fixes

Run `npm test`, `npm run lint` and `npm run build` in PLUG. Sixteen regression tests cover local recommendations in all 16 cities, alternate city spellings, saved workshop references, feed selection, classification metrics, scoring, activity, eligibility, custom interests, feedback, overnight conflicts, external links, buddy preferences, catalog renewal, leap days and organizer notices. Browser checks used Chromium at widths of 320, 390, 480, 768, 1280 and 1440 pixels with external images and fonts blocked. They covered signup, login, navigation and the mobile layout on larger screens.

- Restored the Vite entry page and moved quick date options onto the active Explore screen. Tonight includes starts from 18:00 today. This weekend means the remaining Saturday and Sunday of this week. The date picker compares the full local date, including year.
- Fixed login clearing interests and categories. Verified signup, edits, ranking changes and saved events after reload.
- Checked event details, joining and leaving. Creation checks dates and HTTPS links, remembers the buddy setting and saves hosted events locally. Fixed negative buddy counts for small events.
- Removed the fixed event-ID scoring bonus and hardcoded match percentages. Tightened text matches after a startup event mentioning food systems was incorrectly linked to Cooking.

### Remaining limitations and work attempted

| Issue | What was tried and what remains |
| --- | --- |
| Accounts and security | Traced login and password forms and found no identity service. Labeled demo behavior, replaced the simulated Google sign-in label and removed the inactive recovery link. Credentials are not authenticated. A shared device provides no security boundary. Real login, recovery and protected storage require an identity provider and server. |
| Local storage | Separated email-based profile storage and persisted preferences, saves, plans, groups, ratings, chats, matches and organizer updates. Published events are intentionally shared between profiles on this browser. Tested reloads and added a warning for hosted-event storage failure. Clearing site data, private browsing and quota limits can still lose changes. For local HTML files, moving or renaming the file may change which storage the browser uses. There is no cross-device sync. |
| Live events and accurate distances | Anchored sample dates to the first visit so they remain stable when browser storage is available. The sample schedule refreshes automatically using recurring fictional listings. Hosted events keep their chosen dates. Times use the browser’s local clock, including for distant cities. Missing end times default to two hours. Removed fabricated buddy distances and limited proximity scoring to matching locations. A live listing feed and verified coordinates are unavailable. |
| Social activity | Inspected the local contact, chat and permission state. Connected buddy settings to matching, added a copyable invitation and displayed calendar reminders in the app. Candidate availability and group styles are simulated. The chat and social feed are local demos. No remote delivery service or second connected user exists. |
| External assets | Tested with external requests blocked and added event and profile image fallbacks. Some profile images and fonts still depend on external hosts and may be unavailable offline. |
