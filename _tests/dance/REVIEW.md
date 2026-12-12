# Dance Stage review

December 11, 2026 · [Live page](https://den-run-ai.github.io/dance/) · [Reviewed source](https://github.com/den-run-ai/den-run-ai.github.io/blob/2ae41bbdae10e6ca19b6392402dfffad836d3831/dance/index.html)

The live HTML matched the source and published copy. All 685 in-page checks passed on that version. Playing the show uncovered problems that isolated samples of its 36 styles and 70 moves missed.

## What changed in this draft

| Priority | Reproduction on the reviewed version | Change and verification |
| --- | --- | --- |
| High | Let Auto DJ go from Slap house at 124 BPM to Waltz at 60. The first offbeat chord was scheduled 161 ms after the downbeat. | Split scheduling at the tempo change. The chord now lands at 333 ms, one third of the incoming beat. The test records note times even with drawing stopped. |
| High | At 30 fps the opening kick could disappear. At 10 fps, two seconds of House advanced 2.1 beats. | Queue the first step on start. Use audio time with a wall-clock fallback and a 30 ms scheduling timer. House advances 4.2 beats in the 10, 30 and 60 fps tests. |
| High | From Bounce at 120 BPM select Headspin 3.2 beats after landing. It started in the inverted part of the move. | Start a move from its preparation pose and finish rolling upright before mirroring. In a 60 fps sample the largest one-frame head displacement at entry fell from about 122 to 9 units on a 400-unit stage. The suite also checks Headspin exits and skips into Windmill. |
| High | Select Techno and Robot during House, then immediately press Encore. The buttons could disagree with the playing song and move indefinitely. | Encore takes pending manual choices, resets the phrase and fades the old audio. The first press of either Auto or skip control also performs its action. |
| High | At 844 × 390 the whole control deck began below the viewport. At 320 × 568 the tempo slider overlapped Sound by 16–24 px. | Place controls beside the stage in short landscape windows, tighten small screens and protect keyboard focus. Eight sizes run in the suite. A separate Chromium sweep covered 21 sizes, all ten programs, both sound labels, and web and fallback fonts. |
| Medium | Leap could land a foot about 15 units beyond the platform. A Worm knee centre could dip about 15 units below it. | The deck extends during the entrance. The knee bends only as far as the floor allows. The test reads the transformed joints used by the renderer. Only the Worm picture reference changed. |
| Medium | The accelerating tracks immediately overrode a manual tempo. There was no pause control. | The slider overrides acceleration until a track change or reselecting that accelerating style. Pause freezes the show and suspends audio. An upcoming selection appears above the crowd. Reduced motion removes particle bursts. |

The music patterns, Auto DJ running order and recorded preferences are unchanged. Scheduled times describe the Web Audio events. Bluetooth delay, device speakers and listener preference need separate evaluation.

## What to build next

| Order | Experiment | How to tell whether it helps |
| --- | --- | --- |
| 1 | **Practice mode.** Start with Midnight shuffle and T-step. Offer a mirrored view, half or three-quarter speed, an eight-count loop and an optional count-in. Keep text upright. Let longer moves such as Worm loop for 16 counts so they can finish. | Repeat four loops without a cut, a repeated pickup or a gradual offset. A dancer should be able to tell which foot takes weight on counts 1 and 5. |
| 2 | **Give each dance a weight shift.** In Salsa, carry the pelvis over the stepping foot before the free heel lifts. In Heel toe, keep the pelvis quieter and pivot on the heel. In Jig step and Sevens, make the vertical hop and lateral travel visibly distinct. Preserve intentional slides in Glide and Moonwalk. | Review side-by-side slow motion without the labels. Measure planted-foot travel only during authored contact intervals. Salsa and Heel toe scored as visually close in the existing checks, which makes them good candidates to compare. |
| 3 | **Let the music lead the transition.** Use a short pickup into a new phrase and preserve the outgoing reverb tail. Try a low-pass drum fill between Club tracks and a clean cutoff before the first Waltz bass note. Offer independent Music and Effects levels for cheers, fills and landings. | Compare at matched volume on headphones and a phone. Check a Club-to-Club cut, Slap house to Waltz and Waltz to Trance. The first bass note and the dancer’s landing should agree without stacked kicks. |
| 4 | **Make the wall follow the sound.** The current meter follows a repeating animation. Drive three groups from bass, midrange and treble with short attack and slower release. Keep a quiet area behind the head and titles. Include a still backdrop in reduced motion. | Solo a kick, a melody and a hi-hat. Each should light a distinct set of bars. Inspect a high leap on a small phone with every costume. |
| 5 | **Build a short set.** Start with House, Techno, Trap, Italo disco and Midnight shuffle. Allow reordering, pinning a move, and sharing a URL that restores the set without autoplay. | Reload on another phone and verify the order, chosen moves and silent initial state. Reject unknown IDs and fall back to the usual show. |

For new music, audition an alternate eight-bar Disco phrase with a short brass response in bars 4 and 8, and an alternate Synth pop phrase that leaves space between the lead and bass. Keep each as an opt-in comparison. The existing pulse and pitch tests can identify technical regressions. The person dancing should choose the arrangement.

## Before publishing

- On a physical iPhone in Safari, check the silent switch, headphones, app switching, an interruption, and returning to a paused show. A deliberate pause should survive all of them.
- Try the two tempo transitions above, then queue Robot and press Encore. Listen for a missing pickup, a lingering old kick or a sharp level change.
- Compare Headspin, Worm and Leap at 70, 120 and 180 BPM. Watch both directions of the Worm and the contact shadow on landing.
- Repeat with reduced motion, one-handed landscape controls and keyboard focus in the move list. Verify the next cue stays readable without obscuring the feet.

Chromium automation covers the listed regressions. Physical iPhone behavior and the proposed musical arrangements remain unverified.
