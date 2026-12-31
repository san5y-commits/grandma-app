# အန်းမား · Grandma's Day

A simple app for an older person with scoliosis and knee pain, in Burmese and English.

- **Camera check, on by default:** counts her real movements and shows "Right!" or what to fix, with the wrong body part in red
- Three levels with nine exercises shown in 3D (made in Blender). It gets easier after pain, and only goes up if a doctor or physiotherapist agrees
- A daily pain question, ways to ease pain, warning signs and one-tap calls
- For family: record your own voice for her, a 14-day list for the doctor, and a 30-second strength check

## Put it online
Repository **Settings → Pages → Deploy from a branch → main / (root) → Save**.
Open the link on the phone and choose **Add to Home Screen**.

## Change the words
All text is in `index.html`, under `WORDS`. `en` is English and `my` is Burmese.

## Animations
`blender/render.py` makes every frame. Run `python3 blender/render.py frames`, then `python3 blender/pack.py frames anim`.

## Camera check
`coach.js` holds the rules. Google MediaPipe Pose Landmarker 1.5.0 (Apache-2.0, free, all files in `pose/`) finds 33 body points. It starts with the "full" model on the graphics chip and steps down to the "lite" model or the processor by itself on a slow phone.

- She can face the phone. Turned a little sideways is best: then it can also see if she leans back.
- A line shows how high to lift; it turns green when she gets there.
- **Try the camera** on the home screen shows whether head, knees, feet and light are fine.
- Everything runs in the phone's browser. Video is never saved or sent, and the page's security rule only lets it talk to its own site, which also blocks the usage log inside Google's library.

Tested with 3D figure films (facing, half-turned, side-on) and stand-ups in three public videos of real people, **not yet with an older person at home**. Known weak spots: half-turned, a half-height knee straightening is sometimes marked right; facing the phone it cannot see leaning back. Heel raises are only counted; ankle and breathing are not checked. It does not judge pain, balance, safety or the shape of the back, and it does not detect falls. If it cannot see her for 40 seconds, it carries on without checking. Limits are starting values, not medical ones.

`node test/coach.test.js` plays right and wrong movements to the rules.

## Voice
`voice/my.mp3` holds every spoken Burmese line and `voice/my.json` says where each starts and ends. Made with ElevenLabs (elevenlabs.io), voice "Su - Calm", for non-commercial use. Without these files the app uses sounds and text only.

## Colours
One colour has one meaning, and labels or shapes always say the same thing:
jade = exercise, blue = easing pain, plum = how I feel, red = help or stop, gold = progress and the leg that moves.
Gold and dark blue are opposite hues, so the moving leg stands out. Pain faces go from light to dark.

## Privacy
Phone numbers and pain records stay on the phone. Never write them in this code.

## Health information
General advice only. A doctor or physiotherapist should check the exercises for the person using them.
The app has no exercises to correct scoliosis, because those must be planned for each person.
The exercise counts were chosen to be low; they are not a prescription.

Based on:
- https://www.nhs.uk/conditions/back-pain/
- https://www.nhs.uk/live-well/exercise/sitting-exercises/
- https://www.bhf.org.uk/informationsupport/heart-matters-magazine/activity/knee-strengthening-exercises
- https://www.rjah.nhs.uk/our-services/therapy/supported-self-care/back-pain/
