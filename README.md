# အန်းမား · Grandma's Day

A simple app for an older person with scoliosis and knee pain, in Burmese and English.

- Six slow chair exercises with 3D animations made in Blender, and a counter
- Optional camera check for three exercises (straighten knee, lift knee, stand up)
- One-tap routine of five sitting exercises with rests, and a gentler version for sore days
- Sounds that rise for "move" and fall for "slowly back"
- Ways to ease pain
- A daily pain check with a 7-day view, and a 14-day list to share with the doctor
- Warning signs and one-tap calls

## Put it online
Repository **Settings → Pages → Deploy from a branch → main / (root) → Save**.
Open the link on the phone and choose **Add to Home Screen**.

## Change the words
All text is in `index.html`, under `WORDS`. `en` is English and `my` is Burmese.

## Animations
`blender/render.py` makes every frame. Run `python3 blender/render.py frames`, then `python3 blender/pack.py frames anim`.

## Camera check
Uses MediaPipe Pose (Apache-2.0, files in `pose/`) inside the browser. Video is never saved or uploaded.
It needs an `https://` address, which GitHub Pages gives. It downloads about 12 MB the first time.
It has been tested on the animated figure, not on real people. It is a helper, not a medical device, and it does not detect falls.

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
