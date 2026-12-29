# Walk Hoboken

Walk from **Hoboken Terminal to Stevens Institute of Technology** in first person. Follow Washington Street to campus, continue under Gateway’s glass bridge to Castle Point Lawn, or turn off directions and explore Hoboken at your own pace.

[Run locally](#run-locally) · [Choose a walk](#choose-a-walk) · [Explore Stevens](#explore-stevens) · [Walking controls](#walking-controls) · [Campus tour plans](#campus-tour-plans)

![The illuminated clock tower and waiting room reflected in the wet plaza at Hoboken Terminal](docs/hoboken/terminal.jpg)

**Based on [Jetpack City](https://github.com/dannomayernotabot/jetpack-city), created by [Danno (@dannomayernotabot)](https://github.com/dannomayernotabot).** The original developer created the browser-based city renderer, open map pipeline, cycling and jetpack simulation. This independent project adds first-person walking, two connected routes and custom Hoboken landmarks.

## Choose a walk

Open **Walks** in the top left or press `G` while on foot. **Start** takes you to a route’s first stop. **Join here** points you to the nearest part of the path and keeps you where you are.

| Walk | Distance | What you'll see |
| --- | --- | --- |
| Terminal to Stevens | 0.71 mi · 1.15 km | Hoboken Terminal, City Hall, Washington Street and Edwin A. Stevens Hall |
| Stevens campus | 0.30 mi · 477 m | Gateway, the Morton–Peirce passage, Walker Gymnasium and Castle Point Lawn |
| Free walk | Your choice | Pick a spot on the map or use **Landmarks**. No route line or reminders to rejoin. |

| Walks menu at Gateway | Stevens campus route |
| --- | --- |
| ![Walks menu with both guided walks and Free walk selected](docs/hoboken/walks.jpg) | ![The teal path from Hudson Street through campus to Castle Point Lawn](docs/hoboken/campus-route.jpg) |

## Terminal to Stevens

Step out of the terminal and follow the teal line along Hudson Place. Turn onto Hudson Street, take Newark Street to Washington Street, and head north past City Hall. At 5th Street, turn toward Stevens. At Edwin A. Stevens Hall, choose **Continue to campus** to keep walking from the same sidewalk. Both walks together cover about **1.01 miles (1.62 km)**.

| Terminal to campus | City Hall at night | North on Washington Street |
| --- | --- | --- |
| ![The route map shows the turns from the station to Stevens](docs/hoboken/route.jpg) | ![City Hall and its clock reflected in the wet street](docs/hoboken/city-hall.jpg) | ![First-person view of Washington Street with the next turn and distance to Stevens](docs/hoboken/washington.jpg) |

Open the round map to see the whole route. If you wander off, the guide points back to the nearest part of the walk. The **Landmarks** menu also lets you jump to places like Church Square Park, Hoboken Public Library and Pier A Park.

## Explore Stevens

The campus walk starts on Hudson Street beside **Edwin A. Stevens Hall**. The steps to DeBaun Auditorium face 5th Street. Head north past Carnegie Laboratory, then turn right onto 6th Street to walk under Gateway’s glass bridge.

| Gateway Academic Center at night | Castle Point in the morning |
| --- | --- |
| ![Gateway’s two brick halls and glass bridge reflected in the wet pavement on 6th Street](docs/hoboken/gateway.jpg) | ![The path across the lawn with the S.S. Stevens anchor on the right and Howe Center ahead](docs/hoboken/castle-point-lawn.jpg) |

Open **Landmarks** with `L` to start at any of the stops in bold below. The buildings are exterior models. You can walk up the steps and under the bridges. The doors stay closed.

### From Gateway to River Terrace

Start at **Gateway Academic Center** and walk under the bridge. Turn right on River Terrace to see **Babbio Center** opposite Burchard, then look for McLean Hall’s vertical stair window. Turn left at River Terrace instead to reach Morton, Peirce and Kidde. Walk under one connector, cross the courtyard and come back under the other.

| Babbio Center | Morton Hall at night |
| --- | --- |
| ![Three silver lecture rooms project over the entrance to Babbio Center](docs/hoboken/babbio.jpg) | ![Morton’s copper window panels and brick chimneys at the corner of River Terrace](docs/hoboken/morton.jpg) |

### The gym, lawn and waterfront

Start at **Walker Gymnasium** and follow the curved brick wall toward the lawn. Look for the covered path along Schaefer Athletic Center beside the Samuel C. Williams Library.

Choose **Stevens Institute of Technology** for the lawn by the S.S. Stevens anchor, facing Howe Center. **University Center Complex** looks between the two residence towers. **Castle Point** takes you down to the waterfront for the Manhattan skyline.

| Walker Gymnasium | University Center Complex |
| --- | --- |
| ![The brick walk and stairs leading to Walker’s blue arched window](docs/hoboken/walker.jpg) | ![The bridge between the two glass residence towers seen from the lawn](docs/hoboken/university-center.jpg) |

<details>
<summary>Four more views from the walk</summary>

| Edwin A. Stevens Hall from 5th Street | Carnegie Laboratory on Hudson Street |
| --- | --- |
| ![The central tower, sandstone trim and brick approach to DeBaun Auditorium](docs/hoboken/stevens-hall.jpg) | ![Carnegie’s tall arched windows and stone entrance beside Gateway](docs/hoboken/carnegie.jpg) |
| **Morton, Peirce and Kidde courtyard** | **Schaefer Athletic Center and Williams Library** |
| ![Peirce Hall and the two covered connections seen from the courtyard](docs/hoboken/courtyard.jpg) | ![The covered glass lobby of Schaefer on the left and the brick library on the right](docs/hoboken/schaefer.jpg) |

</details>

### Explore freely

At the lawn, select **Explore freely** to end guidance. You can also choose **Free walk** at any time. Open the round map and pick another starting point, or use **Landmarks** to visit Pier A Park and look back at the Terminal across the water.

| Arrival at Castle Point Lawn | Free walk in Pier A Park |
| --- | --- |
| ![The guide offers Explore freely beside the anchor and Howe Center](docs/hoboken/arrival.jpg) | ![A path through Pier A Park with the terminal clock tower across the water](docs/hoboken/pier-a.jpg) |

Use the **Copy link** control to share your position, viewing angle and selected walk. The [campus reference notes](docs/hoboken/references.md) explain how we handled conflicting photo dates and construction.

## Campus tour plans

For a student catching the PATH to Hoboken for the first time, recognizing the turn onto 5th Street can be as useful as knowing the address. The long-term goal is a virtual tour of Stevens and the places students use around Hoboken.

- **Expand Free Walk.** Refine sidewalks, crossings and waterfront paths beyond the two guided routes.
- **Find a building.** Recognize lecture halls, residence halls and the library from the street, then see which entrance to look for.
- **Explore student life.** Discover study spots, places to eat, grocery stores, parks and transit stops along the way.
- **Add more tours.** Connect the residence halls, the library and the waterfront, then build a downtown loop.

This is an independent prototype. Many façades and storefronts are generated from map data. Routes, building entrances and accessibility details may have inaccuracies.

## Run locally

You'll need [Node.js 24](https://nodejs.org/), a browser with WebGL 2 and an internet connection for map tiles. Clone the project once.

```sh
git clone https://github.com/Jerrytd579/walk-hoboken.git
cd walk-hoboken
```

Choose a startup method below, then open the local URL printed by Vite, usually [http://127.0.0.1:5173/](http://127.0.0.1:5173/). You start on foot at Hoboken Terminal. The first load can take longer while the browser compiles shaders. Press `Ctrl+C` in the terminal to stop the server.

Once the server is running, open [the campus walk](http://127.0.0.1:5173/?walk=campus) or [Free Walk](http://127.0.0.1:5173/?walk=free) directly. If Vite picked another port, append `?walk=campus` or `?walk=free` to the URL it printed.

### Ubuntu or PowerShell with WSL

Install Node.js 24 and npm **inside Ubuntu**. If you use [nvm](https://github.com/nvm-sh/nvm), run `nvm install` in the project folder in Ubuntu. It reads the version from [`.nvmrc`](.nvmrc).

From the project folder, run the command for your terminal.

| Terminal | Start the walk | Reinstall dependencies and start |
| --- | --- | --- |
| Ubuntu | `./start.sh` | `./start.sh --install` |
| Windows PowerShell with the `Ubuntu` WSL distribution | `.\start.cmd` | `.\start.cmd --install` |

Both commands use the same Linux dependencies and install them on the first run. If you see a `node:util` error mentioning `styleText`, check your Node version in Ubuntu, switch to Node 24 and use the reinstall command.

### Native Windows, macOS or Linux

With Node 24 on your path, run these commands in the same environment. Use a separate clone if you also run the project under WSL, since Vite installs platform-specific binaries.

```sh
node --version
npm ci
npm run dev
```

In Windows PowerShell, use `npm.cmd` if script execution is disabled.

## Walking controls

| Action | Control |
| --- | --- |
| Walk or sidestep | `W` `A` `S` `D` |
| Look around | Drag, or click to capture the mouse and press `Esc` to release it |
| Turn with the keyboard | `←` `→` |
| Run forward | `Shift` + `W` |
| Jump | `Space` |
| Choose a walk or turn off directions | `G` or **Walks** |
| Restart the selected walk or return to a street in Free Walk | `R` |
| Open landmarks | `L` |
| Switch day and night | `T` |
| Switch between walking and cycling | `F` |
| Take off or land with the jetpack | `J` |

On a phone, hold to walk, slide sideways to turn, and slide up to run. Tap the round map for a larger view.

## How it works

The simulator uses TypeScript, Three.js and Vite. [Hoboken’s two routes and stops](cities/hoboken/city.ts) use geographic coordinates. The [walking controller](src/walk.ts) handles movement, curbs, collisions and jumping. The [route guide](src/walk-route.ts) projects your position onto the path to calculate the next turn and distance remaining.

The [campus models](cities/hoboken/landmarks.ts) use original geometry for features such as Gateway’s bridge and Walker’s curved walls. A shared [PNG texture](public/hoboken/stevens-trim.png) adds lettering, window frames and masonry details. A separate [building list](cities/hoboken/book.json) corrects floor counts and selected finishes on 16 nearby buildings.

The [city notes](cities/hoboken/NOTES.md) document the map survey and architectural references. The [original engine guide](docs/how-it-works.md) explains how streets, terrain and buildings are generated. Run `npm test` for the test suite and `npm run build` for a production build in `dist/`.

## Credits and data

- [Jetpack City](https://github.com/dannomayernotabot/jetpack-city) © 2026 dannomayernotabot, released under the [MIT license](LICENSE). The original project also credits [Bike Around NYC](https://bikearoundnyc.com) and [Ride Around SF](https://ridearoundsf.com) as inspiration.
- [Hoboken adaptation](https://github.com/Jerrytd579/walk-hoboken) by [@Jerrytd579](https://github.com/Jerrytd579). Screenshots on this page show the simulator.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). See [Hoboken sources](cities/hoboken/NOTES.md#sources) for local imagery, canopy data and credits.

The browser requests map data directly from third-party services and saves preferences on your device. Location searches go to Photon. The original project's visit counter is restricted to its own hosts.

<details>
<summary>All sources and their licenses</summary>

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL, in [OpenMapTiles](https://openmaptiles.org/) form, served by [OpenFreeMap](https://openfreemap.org/).
- The Ballard Locks use OpenStreetMap outlines and public-domain elevations from the [U.S. Geological Survey](https://www.usgs.gov/3d-elevation-program) (NAVD 88).
- Heights from the [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) on AWS, with [these sources](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- Outlines, heights, uses and materials of buildings from [Overture Maps](https://overturemaps.org/), under the ODbL, with [these sources](https://docs.overturemaps.org/attribution/). If it cannot be reached, the street map has to do.
- Woods from [ESA WorldCover](https://esa-worldcover.org/) 2021 (CC BY 4.0), as part of Overture Maps. © ESA WorldCover project / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium.
- Finer heights of the land, where there are any, from [Mapterhorn](https://mapterhorn.com/), with [these sources](https://mapterhorn.com/attribution).
- Aerial photos of the United States from [The National Map](https://www.usgs.gov/programs/national-geospatial-program/national-map) of the U.S. Geological Survey, in the public domain. You never see the photos themselves. Without them, trees are scattered by chance.
- The houses and trees along Aspen Street in Steamboat Springs were measured on the public-domain USGS [3DEP](https://www.usgs.gov/3d-elevation-program) laser scan CO_CONMGaps_D24 (2024). Outlines also draw on OpenStreetMap and the city's 2003 building layer. The city's 2016 aerial was a visual reference for roofs, trees, paths, drives, fences and poles. Building years came from the Routt County and City parcel layer. House styles, fences and porch lamps draw on the city's 2025 Historic Preservation Design Guidelines.
- The trees of Seattle: [City of Seattle open data](https://data-seattlecitygis.opendata.arcgis.com/) (street trees; tree crowns 2021, made by the University of Vermont Spatial Analysis Laboratory for the city), published for public access and use, no formal licence stated. The tree files in `public/seattle/` are made from it by `tools/seattle/`.
- The bus stops and street corners of Seattle: [City of Seattle open data](https://data-seattlecitygis.opendata.arcgis.com/) (street signs; traffic signals), published for public access and use, no formal licence stated. `transit.json` and `stops.json` in `src/assets/seattle` are made from it by `tools/seattle/transit.mjs`.
- The retaining walls of Seattle: [City of Seattle open data](https://data-seattlecitygis.opendata.arcgis.com/) (retaining walls). `public/seattle/walls.bin` is made from it by `tools/walls.mjs`.
- The lanes, exits and destinations of the freeways around Seattle: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). `public/seattle/lanes.bin` is made from it by `tools/seattle/freeways.mjs` and is under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/) too.
- The fronts and signs of known buildings in Seattle and Steamboat Springs were noted down from public pages. Every entry names its source, in `tools/seattle/book/` and `cities/steamboat-springs/book.json`.
- More sources for [Steamboat Springs](cities/steamboat-springs/NOTES.md#sources) and [Detroit](cities/detroit/NOTES.md#sources) are in their notes.
- Search by [Photon](https://photon.komoot.io/).
- Suggestions for places to see from [Wikipedia](https://www.wikipedia.org/), whose text is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Brick, stone, asphalt, bark and the other surfaces are scans from [Poly Haven](https://polyhaven.com/textures), free for any use under CC0. The copies in `src/assets/mat/` and, with their heights, in `src/assets/ground/` are made smaller (`tools/pack-ground.mjs`). The lawn there is Grass004 from [ambientCG](https://ambientcg.com), also CC0.
- Trees, shrubs and ferns are put together from scanned needles, leaves and bark by [Poly Haven](https://polyhaven.com/models) and [ambientCG](https://ambientcg.com/), free for any use under CC0. `tools/plants/` makes the pictures in `src/assets/flora/`.
- People from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) library, under the MIT License. The copies in `src/assets/folk/` are made smaller, and the crowd in `src/assets/crowd/` is made from them.
- Vehicles by Open Robotics from [Gazebo Fuel](https://app.gazebosim.org/fuel), in the public domain except for the box truck, which is under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The copies in `src/assets/cars/` are rounded off, repainted and without badges.
- Built with [three.js](https://threejs.org/) (MIT), [earcut](https://github.com/mapbox/earcut) and [point-geometry](https://github.com/mapbox/point-geometry) (ISC), [pbf](https://github.com/mapbox/pbf) and [vector-tile](https://github.com/mapbox/vector-tile-js) (BSD 3-Clause).
- The street signs are set in [Overpass](https://overpassfont.org/), under the SIL Open Font License.

These services are free and shared by everybody. If you expect a lot of visitors on your own copy, please host the tiles yourself or support the people who do.

</details>

## License

[MIT](LICENSE) for the code. The map data keeps its own licenses, listed above. The terms for the people, vehicles, surfaces, plants and Seattle’s own data are in [licenses.txt](public/licenses.txt).
