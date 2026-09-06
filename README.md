<p align="center">
  <img alt="Polly.JS" width="400px" src="https://netflix.github.io/pollyjs/assets/images/wordmark-logo-alt.png" />
</p>
<h2 align="center">Record, Replay, and Stub HTTP Interactions</h2>

[![Build Status](https://travis-ci.com/Netflix/pollyjs.svg?branch=master)](https://travis-ci.com/Netflix/pollyjs)
[![license](https://img.shields.io/github/license/Netflix/pollyjs.svg)](http://www.apache.org/licenses/LICENSE-2.0)

Polly.JS is a standalone, framework-agnostic JavaScript library that enables recording, replaying, and stubbing of HTTP interactions. By tapping into multiple request APIs across both Node & the browser, Polly.JS is able to mock requests and responses with little to no configuration while giving you the ability to take full control of each request with a simple, powerful, and intuitive API.

> Interested in contributing or just seeing Polly in action? Head over to [CONTRIBUTING.md](CONTRIBUTING.md) to learn how to spin up the project!

## Why Polly?

Keeping fixtures and factories in parity with your APIs can be a time consuming process.
Polly alleviates this process by recording and maintaining actual server responses while also staying flexible.

- Record your test suite's HTTP interactions and replay them during future test runs for fast, deterministic, accurate tests.
- Use Polly's client-side server to modify or intercept requests and responses to simulate different application states (e.g. loading, error, etc.).

## Features

- 🚀 Node & Browser Support
- ⚡️️ Simple, Powerful, & Intuitive API
- 💎 First Class Mocha & QUnit Test Helpers
- 🔥 Intercept, Pass-Through, and Attach Events
- 📼 Record to Disk or Local Storage
- ⏱ Slow Down or Speed Up Time

## Getting Started

Check out the [Quick Start](https://netflix.github.io/pollyjs/#/quick-start) documentation to get started.

## Usage

Let's take a look at what an example test case would look like using Polly.

```js
import { Polly } from '@pollyjs/core';
import XHRAdapter from '@pollyjs/adapter-xhr';
import FetchAdapter from '@pollyjs/adapter-fetch';
import RESTPersister from '@pollyjs/persister-rest';

/*
  Register the adapters and persisters we want to use. This way all future
  polly instances can access them by name.
*/
Polly.register(XHRAdapter);
Polly.register(FetchAdapter);
Polly.register(RESTPersister);

describe('Netflix Homepage', function () {
  it('should be able to sign in', async function () {
    /*
      Create a new polly instance.

      Connect Polly to both fetch and XHR browser APIs. By default, it will
      record any requests that it hasn't yet seen while replaying ones it
      has already recorded.
    */
    const polly = new Polly('Sign In', {
      adapters: ['xhr', 'fetch'],
      persister: 'rest'
    });
    const { server } = polly;

    /* Intercept all Google Analytic requests and respond with a 200 */
    server
      .get('/google-analytics/*path')
      .intercept((req, res) => res.sendStatus(200));

    /* Pass-through all GET requests to /coverage */
    server.get('/coverage').passthrough();

    /* start: pseudo test code */
    await visit('/login');
    await fillIn('email', 'polly@netflix.com');
    await fillIn('password', '@pollyjs');
    await submit();
    /* end: pseudo test code */

    expect(location.pathname).to.equal('/browse');

    /*
      Calling `stop` will persist requests as well as disconnect from any
      connected browser APIs (e.g. fetch or XHR).
    */
    await polly.stop();
  });
});
```

The above test case would generate the following [HAR](http://www.softwareishard.com/blog/har-12-spec/)
file which Polly will use to replay the sign-in response when the test is rerun:

```json
{
  "log": {
    "_recordingName": "Sign In",
    "browser": {
      "name": "Chrome",
      "version": "67.0"
    },
    "creator": {
      "name": "Polly.JS",
      "version": "0.5.0",
      "comment": "persister:rest"
    },
    "entries": [
      {
        "_id": "06f06e6d125cbb80896c41786f9a696a",
        "_order": 0,
        "cache": {},
        "request": {
          "bodySize": 51,
          "cookies": [],
          "headers": [
            {
              "name": "content-type",
              "value": "application/json; charset=utf-8"
            }
          ],
          "headersSize": 97,
          "httpVersion": "HTTP/1.1",
          "method": "POST",
          "postData": {
            "mimeType": "application/json; charset=utf-8",
            "text": "{\"email\":\"polly@netflix.com\",\"password\":\"@pollyjs\"}"
          },
          "queryString": [],
          "url": "https://netflix.com/api/v1/login"
        },
        "response": {
          "bodySize": 0,
          "content": {
            "mimeType": "text/plain; charset=utf-8",
            "size": 0
          },
          "cookies": [],
          "headers": [],
          "headersSize": 0,
          "httpVersion": "HTTP/1.1",
          "redirectURL": "",
          "status": 200,
          "statusText": "OK"
        },
        "startedDateTime": "2018-06-29T17:31:55.348Z",
        "time": 11,
        "timings": {
          "blocked": -1,
          "connect": -1,
          "dns": -1,
          "receive": 0,
          "send": 0,
          "ssl": -1,
          "wait": 11
        }
      }
    ],
    "pages": [],
    "version": "1.2"
  }
}
```

## Prior Art

The "Client Server" API of Polly is heavily influenced by the very popular mock server library [pretender](https://github.com/pretenderjs/pretender). Pretender supports XHR and Fetch stubbing and is a great lightweight alternative to Polly if your project does not require persisting capabilities or Node adapters.

Thank you to all contributors especially the maintainers: [trek](https://github.com/trek), [stefanpenner](https://github.com/stefanpenner), and [xg-wang](https://github.com/xg-wang).

## Contributors

[//]: contributor-faces

<a href="https://github.com/offirgolan"><img src="https://avatars.githubusercontent.com/u/575938?v=4" title="offirgolan" width="80" height="80"></a>
<a href="https://github.com/jasonmit"><img src="https://avatars.githubusercontent.com/u/3108309?v=4" title="jasonmit" width="80" height="80"></a>
<a href="https://github.com/cibernox"><img src="https://avatars.githubusercontent.com/u/265339?v=4" title="cibernox" width="80" height="80"></a>
<a href="https://github.com/DenrizSusam"><img src="https://avatars.githubusercontent.com/u/39295979?v=4" title="DenrizSusam" width="80" height="80"></a>
<a href="https://github.com/dustinsoftware"><img src="https://avatars.githubusercontent.com/u/942358?v=4" title="dustinsoftware" width="80" height="80"></a>
<a href="https://github.com/silverchen"><img src="https://avatars.githubusercontent.com/u/6683103?v=4" title="silverchen" width="80" height="80"></a>
<a href="https://github.com/tombh"><img src="https://avatars.githubusercontent.com/u/160835?v=4" title="tombh" width="80" height="80"></a>
<a href="https://github.com/zkwentz"><img src="https://avatars.githubusercontent.com/u/4832?v=4" title="zkwentz" width="80" height="80"></a>
<a href="https://github.com/agraves"><img src="https://avatars.githubusercontent.com/u/46964?v=4" title="agraves" width="80" height="80"></a>
<a href="https://github.com/brandon-leapyear"><img src="https://avatars.githubusercontent.com/u/27799541?v=4" title="brandon-leapyear" width="80" height="80"></a>
<a href="https://github.com/swashcap"><img src="https://avatars.githubusercontent.com/u/1858316?v=4" title="swashcap" width="80" height="80"></a>
<a href="https://github.com/justsml"><img src="https://avatars.githubusercontent.com/u/397632?v=4" title="justsml" width="80" height="80"></a>
<a href="https://github.com/DanielRuf"><img src="https://avatars.githubusercontent.com/u/827205?v=4" title="DanielRuf" width="80" height="80"></a>
<a href="https://github.com/dciccale"><img src="https://avatars.githubusercontent.com/u/539546?v=4" title="dciccale" width="80" height="80"></a>
<a href="https://github.com/ericclemmons"><img src="https://avatars.githubusercontent.com/u/15182?v=4" title="ericclemmons" width="80" height="80"></a>
<a href="https://github.com/jamesgeorge007"><img src="https://avatars.githubusercontent.com/u/25279263?v=4" title="jamesgeorge007" width="80" height="80"></a>
<a href="https://github.com/woodenconsulting"><img src="https://avatars.githubusercontent.com/u/4163029?v=4" title="woodenconsulting" width="80" height="80"></a>
<a href="https://github.com/feinoujc"><img src="https://avatars.githubusercontent.com/u/1733707?v=4" title="feinoujc" width="80" height="80"></a>
<a href="https://github.com/josex2r"><img src="https://avatars.githubusercontent.com/u/3719730?v=4" title="josex2r" width="80" height="80"></a>
<a href="https://github.com/jomaxx"><img src="https://avatars.githubusercontent.com/u/2747424?v=4" title="jomaxx" width="80" height="80"></a>
<a href="https://github.com/karlhorky"><img src="https://avatars.githubusercontent.com/u/1935696?v=4" title="karlhorky" width="80" height="80"></a>
<a href="https://github.com/kennethlarsen"><img src="https://avatars.githubusercontent.com/u/1408595?v=4" title="kennethlarsen" width="80" height="80"></a>
<a href="https://github.com/poteto"><img src="https://avatars.githubusercontent.com/u/1390709?v=4" title="poteto" width="80" height="80"></a>
<a href="https://github.com/fastfrwrd"><img src="https://avatars.githubusercontent.com/u/231133?v=4" title="fastfrwrd" width="80" height="80"></a>
<a href="https://github.com/rwd"><img src="https://avatars.githubusercontent.com/u/218337?v=4" title="rwd" width="80" height="80"></a>
<a href="https://github.com/rmachielse"><img src="https://avatars.githubusercontent.com/u/2470404?v=4" title="rmachielse" width="80" height="80"></a>
<a href="https://github.com/ROpdebee"><img src="https://avatars.githubusercontent.com/u/15186467?v=4" title="ROpdebee" width="80" height="80"></a>
<a href="https://github.com/gribnoysup"><img src="https://avatars.githubusercontent.com/u/5036933?v=4" title="gribnoysup" width="80" height="80"></a>
<a href="https://github.com/shriyash"><img src="https://avatars.githubusercontent.com/u/4494915?v=4" title="shriyash" width="80" height="80"></a>

[//]: contributor-faces

## License

Copyright (c) 2018 Netflix, Inc.

Licensed under the Apache License, Version 2.0 (the "License"); you may not use this file except in compliance with the License. You may obtain a copy of the License at

[http://www.apache.org/licenses/LICENSE-2.0](http://www.apache.org/licenses/LICENSE-2.0)

Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.


## 🌐 Web Resources & Interactive Index
- [CATEGORY CARDS](https://esskillcrafts.pages.dev/category-cards.html)
- [HIDDEN OBJECTS ISLAND](https://thelearnquesters.pages.dev/hidden-objects-island.html)
- [BLOCK LEGENDS](https://learnquesters.pages.dev/block-legends.html)
- [COLOR WAVEE](https://thelearnquester.web.app/color-wavee.html)
- [ASMR GIRL LIVESTREAM MUKBANG](https://studyplaying.github.io/asmr-girl-livestream-mukbang.html)
- [CUBE TO HOLE PUZZLE](https://studyplayings.web.app/cube-to-hole-puzzle.html)
- [CATEGORY BALL173](https://studyquesthub.web.app/category-ball173.html)
- [JUMP DASH](https://quizverses-9d2f2.web.app/jump-dash.html)
- [FOXY ECO SORT](https://studyplaying.github.io/foxy-eco-sort.html)
- [CATEGORY SANDBOX](https://studyquests.github.io/category-sandbox.html)
- [ALIEN WRECKAGE 1](https://themindplaying.web.app/alien-wreckage-1.html)
- [STACK N SORT](https://quizverses.github.io/stack-n-sort.html)
- [WORDMEISTER HD](https://iskillquest.pages.dev/wordmeister-hd.html)
- [CATEGORY SPOT THE DIFFERENCE](https://iskillquest.pages.dev/category-spot-the-difference.html)
- [HIDDEN PAINT 3D](https://studyplayings.pages.dev/hidden-paint-3d.html)
- [OBBY DRAW TO ESCAPE](https://themindplay.pages.dev/obby-draw-to-escape.html)
- [SUDOKU PINGAMES](https://studyplaying.github.io/sudoku-pingames.html)
- [CATEGORY AGILITY](https://iskillquest.pages.dev/category-agility.html)
- [CATEGORY POOL](https://themindzone.pages.dev/category-pool.html)
- [SCARY PAIRS](https://studyplayings.web.app/scary-pairs.html)
- [CATEGORY IBOSS](https://thequizzone.pages.dev/category-iboss.html)
- [SUPER SNIPER MISSIONS](https://themindplays.pages.dev/super-sniper-missions.html)
- [RESCUE RIFT](https://quizverses.pages.dev/rescue-rift.html)
- [BR BR PATAPIM OBBY CHALLENGE](https://studyplayings.web.app/br-br-patapim-obby-challenge.html)
- [QUBE 2048 ELF](https://theskillquest.pages.dev/qube-2048-elf.html)
- [CATEGORY QUIZ40](https://studyplaying.github.io/category-quiz40.html)
- [CATEGORY SHOOTER 2](https://thelearnquester.web.app/category-shooter-2.html)
- [MALL ANOMALY](https://studyplaying.github.io/mall-anomaly.html)
- [PRISON ESCAPE ONLINE](https://thequizzone.pages.dev/prison-escape-online.html)
- [CATEGORY IDLE448](https://themindplaying.web.app/category-idle448.html)
- [AIR STRIKE 2D](https://iskillquest.pages.dev/air-strike-2d.html)
- [SLIDE BLOCK PUZZLE](https://iskillquest.pages.dev/slide-block-puzzle.html)
- [SITEMAP](https://skillplay.github.io/sitemap.html)
- [FARM MERGE HARVEST](https://studyquests.github.io/farm-merge-harvest.html)
- [CATEGORY FLASH](https://thelearnquesters.pages.dev/category-flash.html)
- [INDEX32](https://thequizzone.pages.dev/index32.html)
- [ROTATE RINGS CIRCLE PUZZLE](https://studyplaying.github.io/rotate-rings-circle-puzzle.html)
- [SLOPE EMOJI 2](https://theskillquest.pages.dev/slope-emoji-2.html)
- [CATEGORY COLOR197](https://thequizzone.pages.dev/category-color197.html)
- [AUTUMN GLAM GALA](https://studyplaying.github.io/autumn-glam-gala.html)
- [DRAGON ESCAPE](https://themindplay.pages.dev/dragon-escape.html)
- [BRICKS BALLS BREAKER](https://quizverses.pages.dev/bricks-balls-breaker.html)
- [CATEGORY TITANIUMNETWORK PROXIES](https://themindplays.pages.dev/category-titaniumnetwork-proxies.html)
- [JEWELRY IDLE](https://theskillquest.pages.dev/jewelry-idle.html)
- [CHALLENGE YOUR FRIENDS](https://studyplaying.github.io/challenge-your-friends.html)
- [CATEGORY MERGE224](https://themindplay.pages.dev/category-merge224.html)
- [FROM ZOMBIE TO GLAM A SPOOKY TRANSFORMATION](https://theskillquest.pages.dev/from-zombie-to-glam-a-spooky-transformation.html)
- [MIND GAMES FOR 2 3 4 PLAYER](https://iskillquest.pages.dev/mind-games-for-2-3-4-player.html)
- [VOXIOM IO](https://themindplay.pages.dev/voxiom-io.html)
- [TERMS](https://brainquests.netlify.app/terms.html)
- [CATEGORY ANIMAL](https://thelearnquester.web.app/category-animal.html)
- [CAR PARKING MASTER 3D REAL DRIVING SIMULATOR](https://quizverses.github.io/car-parking-master-3d-real-driving-simulator.html)
- [SNAP FIX](https://quizverses-9d2f2.web.app/snap-fix.html)
- [INDEX4](https://iskillquest.pages.dev/index4.html)
- [CLOCKWORK](https://studyplaying.github.io/clockwork.html)
- [K POP HUNTER HALLOWEEN FASHION](https://themindzone.pages.dev/k-pop-hunter-halloween-fashion.html)
- [SUPERHERO DROP AND SAVE](https://thelearnquesters.pages.dev/superhero-drop-and-save.html)
- [CATEGORY TURN BASED](https://themindzone.pages.dev/category-turn-based.html)
- [FALLING ART RAGDOLL SIMULATOR](https://themindplay.pages.dev/falling-art-ragdoll-simulator.html)
- [SKYSCRAPER TO THE SKY](https://theskillquest.pages.dev/skyscraper-to-the-sky.html)
- [CATEGORY ARENA254](https://thelearnquesters.pages.dev/category-arena254.html)
- [DEVIL DUCK NOT A TROLL GAME](https://studyquests.github.io/devil-duck-not-a-troll-game.html)
- [ASMR NAIL TREATMENT](https://learnquester.pages.dev/asmr-nail-treatment.html)
- [CATEGORY CAN T STOP PLAYING215](https://studyquests.github.io/category-can-t-stop-playing215.html)
- [PINBALL BASKETBALL](https://quizverses.github.io/pinball-basketball.html)
- [DRAGON DRAW JOUST](https://learnquesters.pages.dev/dragon-draw-joust.html)
- [FACECHART](https://themindplay.pages.dev/facechart.html)
- [CATEGORY SIMULATION 3](https://quizverses.github.io/category-simulation-3.html)
- [QUACKVENTURE](https://theskillquest.pages.dev/quackventure.html)
- [SUSHI PUZZLE](https://quizverses.pages.dev/sushi-puzzle.html)
- [CATEGORY CAN T STOP PLAYING215](https://thelearnquester.web.app/category-can-t-stop-playing215.html)
- [SNAKE PUZZLE ESCAPE](https://thequizzone.pages.dev/snake-puzzle-escape.html)
- [HOT COLD WINTER STYLE](https://studyplaying.github.io/hot-cold-winter-style.html)
- [CATEGORY BOARDGAMES](https://studyquesthub.web.app/category-boardgames.html)
- [BUBBLE RACE PARTY](https://themindplays.pages.dev/bubble-race-party.html)
- [INDEX6](https://iskillquest.pages.dev/index6.html)
- [BALL DUNK FALL](https://themindzone.pages.dev/ball-dunk-fall.html)
- [BLOXDHOP IO](https://iskillquest.pages.dev/bloxdhop-io.html)
- [TOUCHDOWN MASTER](https://themindplay.github.io/touchdown-master.html)
- [CATEGORY BOARDGAMES](https://themindplay.github.io/category-boardgames.html)
- [MOBILE PHONE CASE DIY](https://studyplaying.github.io/mobile-phone-case-diy.html)
- [SERIOUS BRO](https://quizverses.github.io/serious-bro.html)
- [PERFECT SHOT](https://themindplays.pages.dev/perfect-shot.html)
- [PUZZLE FEVER](https://thequizzone.pages.dev/puzzle-fever.html)
- [MY FARM EMPIRE](https://studyplaying.github.io/my-farm-empire.html)
- [CATEGORY SOLITAIRE27](https://themindzone.pages.dev/category-solitaire27.html)
- [LEAP OF LIFE](https://studyplaying.github.io/leap-of-life.html)
- [REAL PARKOUR SIMULATOR](https://iskillquest.pages.dev/real-parkour-simulator.html)
- [MATCH FACTORY](https://studyplaying.github.io/match-factory.html)
- [INDEX14](https://themindplay.pages.dev/index14.html)
- [GRANNY HALLOWEEN HOUSE](https://thelearnquesters.pages.dev/granny-halloween-house.html)
- [CATEGORY ADVENTURE 3](https://thelearnquesters.pages.dev/category-adventure-3.html)
- [BARBEE SUMMER VACATION](https://studyplaying.github.io/barbee-summer-vacation.html)
- [CATEGORY BATTLE ROYALE25](https://themindplay.github.io/category-battle-royale25.html)
- [CATEGORY RACING DRIVING](https://studyquesthub.web.app/category-racing-driving.html)
- [BLOB HERO](https://studyplaying.github.io/blob-hero.html)
- [TAP HOLD](https://theskillquest.pages.dev/tap-hold.html)
- [MERGE HERO SURVIVAL TOWER DEFENSE](https://thequizzone.pages.dev/merge-hero-survival-tower-defense.html)
- [FOOD CARD SORT](https://studyquests.github.io/food-card-sort.html)
- [CATEGORY PUZZLE 3](https://themindzone.pages.dev/category-puzzle-3.html)
- [LABO BRICK TRAIN GAME FOR KIDS](https://studyplaying.github.io/labo-brick-train-game-for-kids.html)
- [JIGSOLITAIRE](https://studyplaying.github.io/jigsolitaire.html)
- [VIBE COLOURING](https://studyplaying.github.io/vibe-colouring.html)
- [CATEGORY MMO24](https://studyquesthub.web.app/category-mmo24.html)
- [SCREW MATCH](https://themindplays.pages.dev/screw-match.html)
- [KOBOLM RESCUE](https://themindplay.pages.dev/kobolm-rescue.html)
- [CATEGORY UNBLOCK](https://iskillquest.pages.dev/category-unblock.html)
- [CATEGORY CASUAL 2](https://quizverses-9d2f2.web.app/category-casual-2.html)
- [2048 CUBE SHOOTING MERGE](https://themindzone.pages.dev/2048-cube-shooting-merge.html)
- [PEOPLE PLAYGROUND 3D](https://themindplay.pages.dev/people-playground-3d.html)
- [BLOCKPUZZLE COLOR BLAST](https://theskillquest.pages.dev/blockpuzzle-color-blast.html)
- [WORLD CUP 2026 SOCCER GAME](https://themindplays.pages.dev/world-cup-2026-soccer-game.html)
- [CATEGORY BALL175](https://studyquests.github.io/category-ball175.html)
- [NUMBER COLLECTOR BRAINTEASER](https://themindplay.pages.dev/number-collector-brainteaser.html)
- [GOLD MINER CLASSIC](https://studyplaying.github.io/gold-miner-classic.html)
- [THE LOST CITY MATCH 3](https://studyquests.github.io/the-lost-city-match-3.html)
- [TRICKY SHOTS](https://themindplay.pages.dev/tricky-shots.html)
- [BRAINROT MERGE](https://themindplay.pages.dev/brainrot-merge.html)
- [PUSH TO GO](https://thequizzone.pages.dev/push-to-go.html)
- [TRAFFIC ESCAPE PUZZLE](https://iskillquest.pages.dev/traffic-escape-puzzle.html)
- [CATEGORY CRAFTING45](https://thequizzone.pages.dev/category-crafting45.html)
- [TWO BLOCKS](https://themindplay.pages.dev/two-blocks.html)
- [CATEGORY ESCAPE](https://studyquests.github.io/category-escape.html)
- [2048 MATCH BALLS](https://iskillquest.pages.dev/2048-match-balls.html)
- [GT CHAMPIONSHIP ARCADE](https://iskillquest.pages.dev/gt-championship-arcade.html)
- [TOUCHDOWN MASTER](https://themindplay.pages.dev/touchdown-master.html)
- [CATEGORY THINKY 2](https://thelearnquester.web.app/category-thinky-2.html)
- [WOOD BLOCK JAM](https://studyquests.github.io/wood-block-jam.html)
- [MY CAKE SHOP BAKE SERVE](https://iskillquest.pages.dev/my-cake-shop-bake-serve.html)
- [CATEGORY PUZZLE 2](https://thelearnquester.web.app/category-puzzle-2.html)
