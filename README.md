# Our Little Island

A cozy garden island for two, made for phones. Plant, water and harvest in real time, sell to the balloon trader by day and the night stall after dark, and decorate a tree house.

It is a plain web page with no build step: open `index.html` from any web server. Pictures are drawn by the code in `js/`.

- `js/draw.js` drawing tools, `js/people.js` characters, `js/things.js` plants and outdoor things, `js/home.js` the house and furniture
- `js/yard.js` everything you can place outside, `js/path.js` painted paths, `js/food.js` fish and meals, `js/intro.js` the opening story
- `js/world.js` the island map, `js/data.js` prices, times and goals, `js/store.js` saving, `js/game.js` everything else

- `js/net.js` playing together (Firebase Realtime Database, rules in `database.rules.json`), `js/isles.js` the islands and bridges, `js/drifts.js` the 31 daily islands
- `js/pets.js` and `js/creatures.js` what pets look like, `js/petlife.js` what they do, `js/songs.js` the music list
- `js/town.js` and `js/townart.js` the Saturday market town and its games, `js/fishing.js` the fishing game, `js/bugs.js` bug catching, `js/arcade.js` shared parts for the games

Playing together uses a shared code. Anyone who has the code can join that island.

## Notifications

`.github/workflows/notify.yml` runs `tools/notify.mjs` about every 10 minutes. It needs one repository secret, `ISLAND_CODE`, which is the code from Play together. Several codes can be separated by spaces. The keys are worked out from the code in `js/pushkey.js`, and `js/push.js` and `sw.js` are the phone's side.
