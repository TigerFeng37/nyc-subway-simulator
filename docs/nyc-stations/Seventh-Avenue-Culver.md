# Seventh Avenue at Ninth Street

The [Park Slope station](../../src/scene/park-seventh.ts) has two islands on one level. The F local and G board on the outside, the F express on the inside. Both ends offer a paid crossover. To change direction without using stairs, follow the signs for Seventh Avenue, use EL783 on the Manhattan and Queens side or EL784 on the Church Avenue side, cross the hall, then take the opposite lift back down.

## Reading the plan

The [MTA description, page 2](https://www.mta.info/document/148356#page=2) lists eight street stairs, ten platform stairs with eight in use and three elevators. The [station history](https://en.wikipedia.org/wiki/Seventh_Avenue_station_(IND_Culver_Line)) describes the 2018 closure of the middle of the old mezzanine. The simulation keeps that section behind partitions. Two pairs of open stairs serve each end. The filled-in centre bays are an interpretation of the lost stairs. The positions of the stair feet and lift doors, and 4.56 m rise are estimates.

The [November 2026 MTA station amenities inventory](https://data.ny.gov/d/6yjv-fk7g) lists seven turnstiles, one accessible entry and exit, two OMNY machines and eight Help Points. Four turnstiles and the AutoGate are placed at Seventh Avenue and three turnstiles at Eighth Avenue. The distribution between entrances is estimated.

[Andrew Lynch’s track map](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows the straight quartet and the separate express route toward Church Avenue. Across the station centre, the [MTA DOS track survey](https://catalog.data.gov/dataset/mta-dos-track-linear-referencing-system-lrs) puts IND-B-1, B-3, B-4 and B-2 about 9.1, 4.1 and 9.1 m apart. The simulation retains the game’s 3.86 m running pair and the widths fitted to [the southbound island](https://www.openstreetmap.org/way/904605002) and [northbound island](https://www.openstreetmap.org/way/904605001). The street stair clusters and [northwest elevator](https://www.openstreetmap.org/node/11442366629) follow [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). They explain the long projection of the Seventh Avenue hall beyond the platform. Walking ends at fare control. The street stairs and EL782 beyond it are scenery.

## What to look for

* The [2024 platform view](https://commons.wikimedia.org/wiki/File:7th_Avenue_NYC_Subway_Southbound_IND_Culver_Line_Platform,_March_2024.jpg) shows the ochre centre columns, dark-edged yellow tile and patch repairs. The [short inner flight](https://commons.wikimedia.org/wiki/File:7_Av_Culver_td_(2019-02-11)_23.jpg) and [divided end stair](https://commons.wikimedia.org/wiki/File:7_Av_Culver_td_(2019-02-11)_31.jpg) have different widths and surrounds.
* The MTA’s [platform elevator](https://commons.wikimedia.org/wiki/File:7_Av_Elevators_(53347354180).jpg) and [mezzanine landing](https://commons.wikimedia.org/wiki/File:7_Av_Elevators_(53346028317).jpg) informed the glass and steel surrounds, exit headers and route bullets. The game uses its standard moving cabin with solid sliding leaves.
* [David Rios Ferreira’s project photographs](https://davidriosart.com/section/533070-MTA%20Arts%20%26%20Design%20%7C%207th%20Ave%20Station%20%28F%2FG%20Trains%29%20.html) show the white ground, blue stream and iridescent inset fields. The [new shell patterns](../../src/scene/slope-mosaic.ts) are drawn in code. The 12 panels face the continuous frieze in this interpretation. No photographs, scans or map artwork are packaged.

[Walking checks](../../tests/nyc-park-seventh.test.mjs) exercise local and express boarding, both elevator rides in both directions, stair landings, hall continuity, gate limits, upper floor heights over the track portals and train clearances.
