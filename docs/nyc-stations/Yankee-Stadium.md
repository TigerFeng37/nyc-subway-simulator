# 161 Street–Yankee Stadium

## From the B/D to the 4

Use the River Avenue end of the station. Take EL134 from the Manhattan side or EL135 from the Bronx side. Turn into the passage signed for the 4. EL132 stands on the bend before the two escalators. Step inside and choose the Woodlawn platform or the 4 mezzanine. To reach a Manhattan train, leave the car on the mezzanine and cross to EL133. The same four cars work in reverse. EL131, the entrance from the street, is outside the paid walk.

The [MTA equipment inventory](https://data.ny.gov/d/94fv-bak7) identifies the public stops at complex 604. It lists three landings for EL133 but describes access to the Manhattan 4 and just one mezzanine. The game uses those two passenger stops. The two Jerome Avenue cars use their regular service pattern following the October 2026 installation dates in the inventory. The model does not track outages.

The [track map by Andrew Lynch](https://www.vanshnookenraggen.com/_index/docs/NYC_full_trackmap.pdf) shows two three-track lines with side platforms. The 4 passes above the B/D. Riders use the outer tracks, with no stop on either center track. The model retains the surveyed platform centers and crossing angle. The elevated walking level is at 19.197 m, the 4 mezzanine at 14.535 m, the B/D mezzanine at 6.273 m and the lower platforms at 2.074 m. The mezzanine elevations, door orientations and shaft proportions fit the existing station and street model. They are estimates.

## What to look for

* On the 4 mezzanine, look toward the agent booth. The white tile panels pull apart to expose a view through trees. The [MTA photographs of Helene Brandt’s Room of Tranquility](https://www.mta.info/agency/arts-design/collection/room-of-tranquility) show the ceramic frames and the perspective floor. [Lehman College](https://www.lehman.edu/public-art-bronx/art/artists/brandt.php) describes the materials and dimensions.
* Between the stairs in the River Avenue B/D fare hall, the station tablet separates into pieces over rough stone. On the platforms, dark triangular recesses open into rows of five white seats. See [MTA Arts & Design’s Wall-Slide photographs](https://www.mta.info/agency/arts-design/collection/wall-slide) and [Lehman College’s account of Vito Acconci’s installation](https://www.lehman.edu/public-art-bronx/art/artists/acconci.php).
* The game uses original drawings and physical slabs with projecting edges. The window landscape, placement of individual fragments and chair spacing are interpretive. The photographs and track map are reference material only.

[Station architecture](https://ddp-ny.com/projects/yankee-stadium-161st-street-station/) and [the stadium approaches](Bronx-Views.md) give context for the two services and street levels. The [transfer overview](Daylight-Transfers.md#161-streetyankee-stadium) covers the separate Walton Avenue room and event exit.

Run `ATLAS_RAYS=1 node --test tests/nyc-yankee-stadium.test.mjs tests/nyc-mixed-stations.test.mjs tests/bronx-lookouts.test.mjs` to check all three services, entrances to the four moving cars, road and pavement clearance through EL132, walking lanes at the art, the escalators and Gate 6 views.
