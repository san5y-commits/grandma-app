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
`coach.js` holds the rules; MediaPipe Pose (Apache-2.0, in `pose/`) finds the body points. It all runs in the phone's browser and video is never saved or uploaded.
Tests: `node test/coach.test.js` plays right and wrong movements to the checker.

- Judged right or wrong: straighten knee, lift knee, stand up, leg to the side (phone behind her)
- Counted only: heel raises. Posture only: sit tall. Not checked: ankle, breathing
- It notices most, not all, drops onto the chair
- She can sit half-turned and use either leg; it does not check which leg moves. If it cannot see her for 28 seconds, it carries on without checking
- It does not judge pain, balance, safety or the shape of the back, and it does not detect falls
- Tested with moving test figures, not yet with real people. The limits in `coach.js` may need tuning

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
